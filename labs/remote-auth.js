(function (root) {
  'use strict';

  const packet = (user) => ({ src: '10.40.1.25', dst: '8.8.8.8', proto: 6, sport: 54000, dport: 443, inIf: 'port1', user });

  const LAB = {
    id: 'remote-auth',
    code: 'LAB-008',
    title: 'Allow internet access by LDAP and RADIUS user group',
    domain: 'Firewall policies and authentication',
    difficulty: 3,
    fortiosVersion: '8.0',
    hostname: 'FGT-HQ',
    objective: 'Only members of the Staff group, authenticated by either server, may use the internet.',
    topology: [
      'Users 10.40.1.0/24 -- port1',
      'FGT-HQ -- wan1 -- internet',
      'LDAP 10.40.0.10  LDAPS port 636, base DN dc=lab,dc=local, id attribute sAMAccountName',
      '                 bind user cn=svc,dc=lab,dc=local  password BindPass-1',
      'RADIUS 10.40.0.20  shared secret RadSecret-1',
      'Test accounts: jdoe / Passw0rd (LDAP), contractor / Temp-123 (RADIUS)'
    ],
    requirements: [
      'Add an LDAP server named AD that binds with the service account over LDAPS (type regular).',
      'Add a RADIUS server named NPS.',
      'Create a firewall user group named Staff containing both servers.',
      'Change the internet policy so that only Staff users are allowed.'
    ],
    traffic: [
      { id: 'jdoe', label: 'jdoe browsing (LDAP account)', packet: packet('jdoe') },
      { id: 'contractor', label: 'contractor browsing (RADIUS account)', packet: packet('contractor') },
      { id: 'guest', label: 'unknown user browsing', packet: packet('guest') }
    ],
    links: [],
    verify: ['diagnose test authserver ldap AD jdoe Passw0rd', 'diagnose test authserver radius NPS pap contractor Temp-123', 'show user group'],
    initialConfig: `config system interface
edit port1
set ip 10.40.1.1/24
next
edit wan1
set ip 203.0.113.10/24
next
end
config router static
edit 1
set gateway 203.0.113.1
set device wan1
next
end
config firewall policy
edit 1
set name "Users-out"
set srcintf port1
set dstintf wan1
set srcaddr all
set dstaddr all
set service ALL
set action accept
set nat enable
next
end`,
    env: {
      directory: { ip: '10.40.0.10', secure: 'ldaps', port: 636, bindUser: 'cn=svc,dc=lab,dc=local', bindPassword: 'BindPass-1', dn: 'dc=lab,dc=local', cnid: 'sAMAccountName', users: { jdoe: 'Passw0rd' } },
      radius: { ip: '10.40.0.20', secret: 'RadSecret-1', users: { contractor: 'Temp-123' } }
    },
    checks: [
      { id: 'ldap', label: 'The LDAP server AD binds successfully', test: (s) => s.ldap('AD').ok },
      { id: 'radius', label: 'The RADIUS server NPS accepts the shared secret', test: (s) => s.radius('NPS').ok },
      { id: 'group', label: 'Staff contains both servers', test: (s) => s.entries('user group').some((g) => g.id === 'Staff' && ['AD', 'NPS'].every((m) => (g.member || []).includes(m))) },
      { id: 'policy', label: 'Staff users are allowed and unknown users are not', test: (s) => s.trace(packet('jdoe')).allowed && s.trace(packet('contractor')).allowed && !s.trace(packet('guest')).allowed && !s.trace(packet(undefined)).allowed }
    ],
    hints: [
      'The LDAP server needs server, cnid, dn, type, username, password, secure and port.',
      'secure ldaps does not change the port by itself in this lab: set port 636.',
      'A policy is limited to a group with set groups.'
    ],
    solution: `config user ldap
edit "AD"
set server "10.40.0.10"
set cnid "sAMAccountName"
set dn "dc=lab,dc=local"
set type regular
set username "cn=svc,dc=lab,dc=local"
set password "BindPass-1"
set secure ldaps
set port 636
next
end
config user radius
edit "NPS"
set server "10.40.0.20"
set secret "RadSecret-1"
next
end
config user group
edit "Staff"
set member AD NPS
next
end
config firewall policy
edit 1
set groups Staff
next
end`
  };

  root.FGT_LABS = root.FGT_LABS || [];
  root.FGT_LABS.push(LAB);
  if (typeof module !== 'undefined' && module.exports) module.exports = LAB;
})(typeof window !== 'undefined' ? window : globalThis);
