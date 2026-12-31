import katex from 'katex';

export const formatMathText = (text) => {
    if (!text) return '';

    let formatted = String(text).replace(/https?:\/\/[^\/]+\/storage\//g, '/storage/');
    const expressionPattern = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\((.+?)\\\)|\$([^$\n]+?)\$/g;

    return formatted.replace(expressionPattern, (match, displayDouble, displayBracket, inlineParen, inlineDollar) => {
        const expression = displayDouble ?? displayBracket ?? inlineParen ?? inlineDollar;
        const displayMode = Boolean(displayDouble || displayBracket);
        const decodedExpression = expression.trim().replace(/&(?:amp|lt|gt|quot|#039);/g, (entity) => ({
            '&amp;': '&',
            '&lt;': '<',
            '&gt;': '>',
            '&quot;': '"',
            '&#039;': "'",
        })[entity]);

        try {
            return katex.renderToString(decodedExpression, {
                displayMode,
                throwOnError: false,
                strict: false,
                output: 'htmlAndMathml',
            });
        } catch {
            return match;
        }
    });
};
