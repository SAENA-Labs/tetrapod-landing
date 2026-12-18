// Shared drawing coordinates, with positive Y pointing up. Each pair is
// an endpoint, each quartet a quadratic fillet followed by its endpoint.
type Segment = [number,number] | [number,number,number,number];
export const silhouette:Segment[] = [
  [-.119,.857], [.119,.857], [.179,.857,.191,.793], [.271,.302],
  [.288,.213,.363,.161], [.832,-.183], [.893,-.226,.858,-.289],
  [.715,-.547], [.68,-.613,.61,-.588], [.098,-.386],
  [0,-.351,-.098,-.386], [-.61,-.588], [-.68,-.613,-.715,-.547],
  [-.858,-.289], [-.893,-.226,-.832,-.183], [-.363,.161],
  [-.288,.213,-.271,.302], [-.191,.793], [-.179,.857,-.119,.857],
];
export const radius=.087;
export const keyX=1.544;
export const keyY=.355;
export const socketY=-.341;
export const vents = Array.from({length:6},(_,row)=>{
  const count=16-row%2;
  return Array.from({length:count},(_,i)=>({
    x:-.179+(i-(count-1)/2)*.192,
    y:(2.5-row)*.211-.011,
  }));
}).flat();
