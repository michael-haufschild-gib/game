export function foldedPaperSound(){
  let gripped=false,sounded=false;
  return (state,previous,effect)=>{
    if(state.scene!==51 || state.props[2]?.state!==1){gripped=false;sounded=false;return;}
    const paper=state.forgedInk;
    if(!paper || !previous?.forgedInk)return;
    if(!gripped){gripped=true;sounded=previous.forgedInk.pinned;}
    if(sounded)return;
    const voice=paper.peel>.19?"lift":paper.tent>.21?"buckle":null;
    if(!voice)return;
    sounded=true;
    effect("folio/"+voice,.39,state.origin+state.props[2].x);
  };
}
