// Form script of "door-sheet": proposes the hinge pack. The pack depends on the area of the leaf, the lock and the swing together,
// with a threshold on the area: more than one property in a way a table of codes does not say (section 5.3 of Part 4).
export default function fill(input) {
  const ops = [];
  const mine = input.plan.forms.find((f) => f.form === input.form);
  for (const path of mine.units) {
    const unit = input.units.find((u) => u.path === path);
    const area = (unit.values.width * unit.values.height) / 1000000;
    const heavy = area > 2.3 && unit.values.lock === 'motorised';
    const outward = unit.values.direction === 'outward';
    if (heavy && outward) {
      ops.push({ op: 'todo', form: input.form, unit: path, slot: 'hinge_pack', hint: 'Heavy motorised leaf opening outward: confirm the hinge pack with the workshop', why: 'two rules disagree' });
    } else if (heavy) {
      ops.push({ op: 'set', form: input.form, unit: path, slot: 'hinge_pack', value: 'H4R', why: 'leaf area above 2.3 m2 with a motorised lock' });
    } else if (outward) {
      ops.push({ op: 'set', form: input.form, unit: path, slot: 'hinge_pack', value: 'H3X', why: 'outward opening needs anti-lift hinges' });
    } else {
      ops.push({ op: 'set', form: input.form, unit: path, slot: 'hinge_pack', value: 'H3', why: 'standard leaf, three hinges' });
    }
  }
  return { ops };
}
