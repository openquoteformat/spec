// Form script of "shutter-fit": writes the window of the same mark on each sheet, or says that there is none.
// The value depends on another unit of the order, which a table or an expression of the unit cannot read.
export default function fit(input) {
  const ops = [];
  const mine = input.plan.forms.find((f) => f.form === input.form);
  const frames = input.units.filter((u) => u.product === 'pvc_1' || u.product === 'pvc_2');
  for (const path of mine.units) {
    const unit = input.units.find((u) => u.path === path);
    const frame = frames.find((f) => f.mark === unit.mark);
    if (frame === undefined) {
      ops.push({ op: 'todo', form: input.form, unit: path, slot: 'window_ref', hint: 'No window with the same mark: name the window by hand', why: 'no window with this mark' });
      continue;
    }
    ops.push({ op: 'set', form: input.form, unit: path, slot: 'window_ref', value: `${frame.mark} (line ${frame.line})`, why: 'the window of the same mark' });
    ops.push({ op: 'set', form: input.form, unit: path, slot: 'window_width', value: String(frame.values.width), why: 'the width of that window' });
  }
  return { ops };
}
