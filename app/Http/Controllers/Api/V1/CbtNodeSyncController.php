<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\CbtExam;
use App\Models\CbtNode;
use App\Models\CbtQuestion;
use App\Models\CbtSubmission;
use App\Models\StudentProfile;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CbtNodeSyncController extends Controller
{
    public function heartbeat(Request $request): JsonResponse
    {
        $node = $this->authenticateNode($request);
        if (! $node) {
            return response()->json(['message' => 'Token Node CBT tidak valid.'], 401);
        }

        $validated = $request->validate([
            'active_students' => ['nullable', 'integer', 'min:0'],
            'cpu_usage' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'memory_usage' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'disk_free_mb' => ['nullable', 'integer', 'min:0'],
        ]);

        $active = (int) ($validated['active_students'] ?? 0);
        $node->update([
            'current_active_students' => $active,
            'cpu_usage' => $validated['cpu_usage'] ?? $node->cpu_usage,
            'memory_usage' => $validated['memory_usage'] ?? $node->memory_usage,
            'disk_free_mb' => $validated['disk_free_mb'] ?? $node->disk_free_mb,
            'status' => $node->status === 'maintenance' ? 'maintenance' : ($active > 0 ? 'active' : 'idle'),
            'last_heartbeat_at' => Carbon::now(),
        ]);

        return response()->json([
            'status' => 'ok',
            'node_id' => $node->id,
            'mode' => $node->mode ?? 'cloud',
            'server_time' => Carbon::now()->toIso8601String(),
        ]);
    }

    public function deployExam(Request $request): JsonResponse
    {
        $node = $this->authenticateNode($request);
        if (! $node) {
            return response()->json(['message' => 'Token Node CBT tidak valid.'], 401);
        }

        $validated = $request->validate([
            'exam_id' => ['required', 'integer'],
        ]);

        $examQuery = CbtExam::withoutGlobalScopes()
            ->with(['bank.subject', 'bank.questions', 'classroom'])
            ->where('id', (int) $validated['exam_id']);

        if ($node->tenant_id !== null) {
            $examQuery->where('tenant_id', $node->tenant_id);
        }

        $exam = $examQuery->first();
        if (! $exam) {
            return response()->json(['message' => 'Sesi ujian tidak ditemukan untuk node ini.'], 404);
        }

        $studentsQuery = StudentProfile::withoutGlobalScopes()
            ->with('user')
            ->where(function ($q): void {
                $q->where('academic_status', 'active')->orWhereNull('academic_status');
            });

        if ($exam->tenant_id !== null) {
            $studentsQuery->where('tenant_id', $exam->tenant_id);
        }
        if ($exam->classroom_id) {
            $studentsQuery->where('classroom_id', $exam->classroom_id);
        }

        return response()->json([
            'status' => 'ready',
            'format' => 'smart-school-cbt-lan-v1',
            'deployed_at' => Carbon::now()->toIso8601String(),
            'exam' => [
                'id' => $exam->id,
                'title' => $exam->title,
                'token' => $exam->token,
                'subject' => $exam->bank?->subject?->name,
                'classroom' => $exam->classroom?->name,
                'duration_minutes' => (int) $exam->duration_minutes,
                'passing_score' => (float) ($exam->bank?->passing_score ?? 75),
                'randomize_questions' => (bool) $exam->randomize_questions,
                'randomize_options' => (bool) $exam->randomize_options,
            ],
            'questions' => ($exam->bank?->questions ?? collect())->map(fn (CbtQuestion $q): array => [
                'id' => $q->id,
                'question_text' => $q->question_text,
                'question_type' => $q->question_type,
                'options' => $q->options,
                'correct_answer' => $q->correct_answer,
                'score_weight' => (int) $q->score_weight,
            ])->values()->all(),
            'participants' => $studentsQuery->get()->map(fn (StudentProfile $s): array => [
                'student_profile_id' => $s->id,
                'nisn' => $s->nisn,
                'name' => $s->full_name ?: ($s->user?->name ?? 'Siswa'),
            ])->values()->all(),
        ]);
    }

    public function pullResults(Request $request): JsonResponse
    {
        $node = $this->authenticateNode($request);
        if (! $node) {
            return response()->json(['message' => 'Token Node CBT tidak valid.'], 401);
        }

        $validated = $request->validate([
            'exam_id' => ['required', 'integer'],
            'results' => ['required', 'array'],
            'results.*.student_profile_id' => ['required', 'integer'],
            'results.*.answers' => ['nullable', 'array'],
            'results.*.total_score' => ['required', 'numeric', 'min:0', 'max:100'],
            'results.*.violations_count' => ['nullable', 'integer', 'min:0'],
        ]);

        $examQuery = CbtExam::withoutGlobalScopes()
            ->with('bank')
            ->where('id', (int) $validated['exam_id']);

        if ($node->tenant_id !== null) {
            $examQuery->where('tenant_id', $node->tenant_id);
        }

        $exam = $examQuery->first();
        if (! $exam) {
            return response()->json(['message' => 'Sesi ujian tidak ditemukan untuk node ini.'], 404);
        }

        $passingScore = (float) ($exam->bank?->passing_score ?? 75);
        $validStudentIds = StudentProfile::withoutGlobalScopes()
            ->when($exam->tenant_id !== null, fn ($q) => $q->where('tenant_id', $exam->tenant_id))
            ->pluck('id')
            ->all();
        $validMap = array_flip($validStudentIds);

        $synced = 0;
        foreach ($validated['results'] as $item) {
            $studentId = (int) $item['student_profile_id'];
            if (! isset($validMap[$studentId])) {
                continue;
            }
            $score = (float) $item['total_score'];

            CbtSubmission::withoutGlobalScopes()->updateOrCreate(
                [
                    'cbt_exam_id' => $exam->id,
                    'student_profile_id' => $studentId,
                ],
                [
                    'tenant_id' => $exam->tenant_id,
                    'answers' => is_array($item['answers'] ?? null) ? $item['answers'] : [],
                    'total_score' => $score,
                    'is_passed' => $score >= $passingScore,
                    'violations_count' => (int) ($item['violations_count'] ?? 0),
                    'status' => 'graded',
                    'submitted_at' => Carbon::now(),
                    'last_seen_at' => Carbon::now(),
                ]
            );
            $synced++;
        }

        return response()->json([
            'status' => 'synced',
            'synced_count' => $synced,
        ]);
    }

    private function authenticateNode(Request $request): ?CbtNode
    {
        $token = trim((string) $request->header('X-Cbt-Node-Token', ''));
        if ($token === '') {
            return null;
        }

        $hash = hash('sha256', $token);

        return CbtNode::where('api_token_hash', $hash)->first();
    }
}
