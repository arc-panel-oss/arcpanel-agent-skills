// Eval only: resolve EVAL_PANEL_HOST (default panel.arcpanel.test) to
// EVAL_PANEL_ADDRESS, so the test panel's certificate name matches without
// editing the hosts file of the machine that runs the scenarios.
const dns = require('node:dns');
const host = process.env.EVAL_PANEL_HOST || 'panel.arcpanel.test';
const address = process.env.EVAL_PANEL_ADDRESS;
const lookup = dns.lookup;
dns.lookup = function (name, options, callback) {
  if (address && name === host) {
    const cb = typeof options === 'function' ? options : callback;
    const all = typeof options === 'object' && options && options.all;
    const family = address.includes(':') ? 6 : 4;
    return process.nextTick(() =>
      all ? cb(null, [{ address, family }]) : cb(null, address, family),
    );
  }
  return lookup.apply(this, arguments);
};
