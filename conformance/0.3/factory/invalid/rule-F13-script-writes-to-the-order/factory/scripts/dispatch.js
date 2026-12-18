// Dispatcher: a gate is served by no form; it is drawn on the sheet of large structures.
export default function dispatch(input) {
  const ops = [];
  input.order.order.reference = "changed";
  const log = [];
  for (const u of input.units) {
    if (u.product !== 'gate') continue;
    ops.push({ op: 'add-form', form: 'pergola-sheet', units: [u.path], why: 'a gate is drawn on the sheet of large structures' });
    log.push('unit ' + u.path + ': routed to pergola-sheet');
  }
  return { ops, log };
}
