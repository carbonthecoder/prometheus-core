const FLAVORS = {
  ban: [
    'Shown the exit. Permanently.',
    'Packed their bags and revoked the server key.',
    'One-way ticket to the outside world.',
    'Banned. Don’t forget to write.'
  ],
  kick: [
    'Booted out the front door. They can still knock.',
    'Sent outside to touch some grass.',
    'Kicked. Next time it’s a permanent flight.'
  ],
  warn: [
    'Consider this a polite tap on the shoulder.',
    'Yellow card issued. Watch the next play.',
    'Noted on the permanent record.'
  ],
  timeout: [
    'Put in the quiet corner to think about that.',
    'Mic muted. Take a breather.',
    'Cooling down in timeout.'
  ],
  quarantine: [
    'Roles boxed up. Enjoy the waiting room.',
    'Isolated until staff clears the air.'
  ],
  lock: [
    'Doors bolted. Nobody speaks.',
    'Channel sealed tight.'
  ],
  unlock: [
    'Doors open. Play nice.',
    'Channel unlocked.'
  ],
  nuke: [
    'Wiped the slate clean. Fresh channel, zero history.'
  ],
  rob_fail: [
    'Tripped the alarm and dropped cash on the way out.',
    'Pocket check backfired.'
  ],
  rob_shield: [
    'Bounced straight off their Robbery Shield.'
  ],
  work: [
    'Clocked out with fresh cash.',
    'Honest work pays the bills.'
  ],
  vc_claim: [
    'New sheriff in the voice room.',
    'Crown claimed.'
  ]
};

export function pickFlavor(key) {
  const arr = FLAVORS[key];
  if (!arr?.length) return '';
  return arr[Math.floor(Math.random() * arr.length)];
}
