// A transient second utterance in the existing surtitles. The main line can
// still be read when the reader and Mara have something to say at once.
export function readingCaption(titles){
  let utterance=null;
  return function show(words){
    if(!words){utterance?.remove();utterance=null;return;}
    if(!utterance){
      utterance=titles.ownerDocument.createElement("small");
      utterance.setAttribute("role","status");
      utterance.setAttribute("lang","en");
      titles.append(utterance);
    }
    if(utterance.textContent!==words)utterance.textContent=words;
  };
}
