import Prism from "prismjs";
import "prismjs/components/prism-jsx";
import "prismjs/components/prism-json";

// Only highlight the static project files distributed with this build.
export function highlight(filename, text) {
  const extension = filename.split(".").pop();
  const grammar = Prism.languages[extension];
  return grammar ? Prism.highlight(text, grammar, extension) : null;
}
