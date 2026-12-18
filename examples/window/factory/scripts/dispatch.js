// Dispatcher: adds the fitting sheet "shutter-fit" to a roller shutter whose box is not round
// when the order also holds a window with the same mark. What `serves` and `when` cannot say:
// the rule reads another unit of the order (section 5.3 of Part 4).
export default function dispatch(input) {
  const ops = [];
  const log = [];
  const marks = new Set(input.units.filter((u) => u.product === 'pvc_1' || u.product === 'pvc_2').map((u) => u.mark));
  for (const u of input.units) {
    if (u.product !== 'rs_box' || u.values.box_shape === 'round') continue;
    if (!marks.has(u.mark)) {
      log.push(`unit ${u.path}: no window with the mark "${u.mark}", no fitting sheet`);
      continue;
    }
    ops.push({ op: 'add-form', form: 'shutter-fit', units: [u.path], why: 'the box is not round and a window has the same mark' });
  }
  return { ops, log };
}
