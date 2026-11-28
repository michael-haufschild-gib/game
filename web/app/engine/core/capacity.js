// Two submissions can overlap. The animation clock keeps running while the
// GPU finishes them. Device loss also settles a fence and releases its slot.
export function frameCapacity(queue, depth = 2) {
  let pending = 0;
  const retire = () => { pending--; };
  return {
    get ready() { return pending < depth; },
    submitted() { pending++; queue.onSubmittedWorkDone().then(retire, retire); },
  };
}
