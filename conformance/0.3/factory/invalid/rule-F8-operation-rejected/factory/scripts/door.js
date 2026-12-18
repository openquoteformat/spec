// Form script of door-sheet: the barrel reference depends on the width of the leaf; a double door needs one for each leaf.
export default function fill(input) {
  const ops = [];
  const mine = input.plan.forms.find((f) => f.form === input.form);
  for (const path of mine.units) {
    const unit = input.units.find((u) => u.path === path);
    if (unit.values.door_type === 'double') {
      ops.push({ op: 'todo', form: input.form, unit: path, slot: 'barrel_ref', hint: 'Two leaves: give one barrel reference for each leaf', why: 'a double door has two barrels' });
    } else {
      ops.push({ op: 'set', form: 'motor-list', unit: path, slot: 'barrel_ref', value: unit.values.width > 1000 ? 'CYL-35/40' : 'CYL-30/35', why: 'barrel length from the width of the leaf' });
    }
  }
  return { ops };
}
