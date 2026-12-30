// src/photoColumns.js - how All Gallery lays out its pictures: columns that fill up evenly, tall and wide pictures mixed.
// A phone has two columns, and now and then a wide picture across both

const shape = ({ size: [width, height] }) => height / width;
/** about how high a picture stands with its frame, in widths of its column. A polaroid adds its foot.
    In the narrow columns of a phone that is more of the width, and a long name takes a second line */
const plain = 0.09;
const high = ({ photo, frame }, narrow) => shape(photo) + plain + (frame !== "polaroid" ? 0 : !narrow ? 0.22 : photo.event.length > 17 ? 0.52 : 0.385);
const total = (items, narrow) => items.reduce((sum, item) => sum + high(item, narrow), 0);

/** the few go evenly between the many, both keep their order */
function between(many, few) {
  const step = (many.length + few.length) / few.length;
  const list = [...many];
  few.forEach((photo, index) => list.splice(Math.round(step * (index + 0.4)), 0, photo));
  return list;
}
const mixed = (list) => {
  const few = list.filter((photo) => shape(photo) < 1.3);
  return few.length ? between(list.filter((photo) => !few.includes(photo)), few) : list;
};

/** every picture goes to the column that is the shortest so far. One in three is a polaroid, never two side by side at the top */
function fill(list, count) {
  const columns = Array.from({ length: count }, () => ({ high: 0, items: [] }));
  mixed(list).forEach((photo) => {
    const at = columns.reduce((low, one, index) => (one.high < columns[low].high - 0.01 ? index : low), 0);
    const { items } = columns[at];
    const item = { photo, frame: (items.length + at * 2) % 3 === 1 ? "polaroid" : "line" };
    items.push(item);
    columns[at].high += high(item);
  });
  return columns.map(({ items }) => items);
}

/** a column in which some pictures are polaroids, evenly apart */
const framed = (photos, count, from) => {
  const polaroids = Array.from({ length: count }, (_, at) => Math.floor(((at + from) * photos.length) / count));
  return photos.map((photo, at) => ({ photo, frame: polaroids.includes(at) ? "polaroid" : "line" }));
};

/** two columns that end at the same height, as a picture across both follows: tries every way to share out the few pictures,
    then which of them become polaroids (about one in three), as those are higher */
function split(photos) {
  const heights = photos.map(shape);
  let best = 1, least = Infinity;
  for (let way = 1; way < 2 ** photos.length - 1; way += 2) {
    const gap = Math.abs(heights.reduce((sum, one, index) => sum + (way & (1 << index) ? one : -one), 0));
    if (gap < least - 0.001) { least = gap; best = way; }
  }
  const [left, right] = [true, false].map((first) => photos.filter((_, index) => Boolean(best & (1 << index)) === first));
  const starts = [0.2, 0.5, 0.8], counts = [1, 2, 3, 4];
  const ways = (side) => counts.filter((count) => count <= Math.ceil(side.length / 2)).flatMap((count) => starts.map((from) => ({ count, items: framed(side, count, from) })));
  let pair = null;
  least = Infinity;
  for (const a of ways(left)) for (const b of ways(right)) {
    const off = Math.abs(total(a.items, true) - total(b.items, true)) + Math.abs(a.count + b.count - photos.length / 3) * 0.03;
    if (off < least) { least = off; pair = [a.items, b.items]; }
  }
  return pair;
}

/** the parts of the page from top to bottom: { across } is one picture over the full width, { columns } are pictures below each other */
export function layOut(list, count) {
  const across = list.filter((photo) => shape(photo) < 0.9);
  if (count > 2 || across.length === 0) return [{ columns: fill(list, count) }];
  const rest = mixed(list.filter((photo) => !across.includes(photo)));
  // an even number of pictures below each wide one, so that both columns come out alike
  const upTo = (index) => (index === across.length ? rest.length : 2 * Math.round((rest.length * index) / across.length / 2));
  return across.flatMap((photo, index) => {
    const some = rest.slice(upTo(index), upTo(index + 1));
    const columns = some.length > 1 && some.length < 16 ? split(some) : fill(some, 2);
    return [{ across: { photo, frame: "line" } }, ...(some.length ? [{ columns: columns.filter((column) => column.length) }] : [])];
  });
}

/** the pictures from top to bottom, as the eye goes over the page */
export const inOrder = (parts) => parts.flatMap(({ across, columns }) => {
  if (across) return [across.photo];
  return columns.flatMap((column) => column.map((item, at) => ({ photo: item.photo, top: column.slice(0, at).reduce((sum, one) => sum + high(one), 0) }))).sort((a, b) => a.top - b.top).map(({ photo }) => photo);
});
