import katex from "katex";
// resources/js/Utils/math.js
var formatMathText = (text) => {
	if (!text) return "";
	return String(text).replace(/https?:\/\/[^\/]+\/storage\//g, "/storage/").replace(/\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\((.+?)\\\)|\$([^$\n]+?)\$/g, (match, displayDouble, displayBracket, inlineParen, inlineDollar) => {
		const expression = displayDouble ?? displayBracket ?? inlineParen ?? inlineDollar;
		const displayMode = Boolean(displayDouble || displayBracket);
		const decodedExpression = expression.trim().replace(/&(?:amp|lt|gt|quot|#039);/g, (entity) => ({
			"&amp;": "&",
			"&lt;": "<",
			"&gt;": ">",
			"&quot;": "\"",
			"&#039;": "'"
		})[entity]);
		try {
			return katex.renderToString(decodedExpression, {
				displayMode,
				throwOnError: false,
				strict: false,
				output: "htmlAndMathml"
			});
		} catch {
			return match;
		}
	});
};
export { formatMathText as t };
