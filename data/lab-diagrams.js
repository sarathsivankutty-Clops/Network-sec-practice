/* Diagram model for each lab (see js/topology.js). Only facts already in the lab's topology text
   or requirements: a diagram must not give away the configuration the learner has to work out. */
(function (root) {
  'use strict';

  const hop = (id, kind, label, sub, link, intf) => ({ id, kind, label, sub, link, intf });
  const diagram = (name, left, right, sub) => ({ center: { id: 'fgt', label: name, sub: sub || [] }, left, right });
  const lan = (label, subnet, ip, port) => [hop('lan', 'pc', label, [subnet], '', [port || 'port1', ip].filter(Boolean))];
  const net = (label, sub, ip) => [hop('wan', 'cloud', label || 'Internet', sub || [], '', ['wan1', ip].filter(Boolean))];
  const isp = (n, name, ip, gw, behind) => [hop(`isp${n}`, 'router', name, [gw], '', [`wan${n}`, ip])].concat(behind || []);

  const diagrams = {
    'snat-ip-pool': diagram('FGT-EDGE', [lan('Billing LAN', '10.10.1.0/24', '10.10.1.1')], [[
      hop('isp', 'router', 'ISP', ['203.0.113.1'], '', ['wan1', '203.0.113.10']),
      hop('api', 'server', 'Partner API', ['198.51.100.25:443', 'allow-list 203.0.113.50'])
    ]]),
    'static-redundancy': diagram('FGT-BRANCH', [lan('LAN', '10.20.0.0/24', '10.20.0.1')], [
      isp(1, 'ISP A', '203.0.113.10', '203.0.113.1'),
      isp(2, 'ISP B', '198.51.100.10', '198.51.100.1', [hop('remote', 'server', 'Remote network', ['172.16.50.0/24'])])
    ]),
    'vip-port-forward': diagram('FGT-EDGE', [[hop('client', 'pc', 'Internet client', ['198.51.100.77'], '', ['wan1', '203.0.113.10'])]], [
      [hop('web', 'server', 'Web server', ['10.30.0.10:80'], '', ['port2', '10.30.0.1'])]
    ], ['public service address', '203.0.113.20']),
    sdwan: diagram('FGT-BRANCH', [lan('LAN', '10.20.0.0/24', '10.20.0.1')], [
      isp(1, 'ISP A', '203.0.113.10', '203.0.113.1'),
      isp(2, 'ISP B', '198.51.100.10', '198.51.100.1')
    ], ['SaaS network', '172.16.80.0/24']),
    'ha-active-passive': diagram('FGT-DC1 (this unit)', [], [
      [hop('peer', 'firewall', 'FGT-DC2', ['peer, priority 128'], 'heartbeat', ['port3'])]
    ]),
    'ipsec-site-to-site': diagram('FGT-HQ', [lan('HQ LAN', '10.1.0.0/24', '10.1.0.1')], [[
      hop('peer', 'router', 'Branch gateway', ['198.51.100.5'], 'internet', ['wan1', '203.0.113.10']),
      hop('branch', 'pc', 'Branch LAN', ['10.2.0.0/24'])
    ]]),
    'initial-setup': diagram('FortiGate', [lan('LAN clients', 'DHCP', '192.168.10.1/24')], [[
      hop('isp', 'router', 'ISP', ['203.0.113.1'], '', ['wan1', '203.0.113.30/24'])
    ]]),
    'remote-auth': diagram('FGT-HQ', [lan('Users', '10.40.1.0/24')], [
      net(),
      [hop('ldap', 'server', 'LDAP', ['10.40.0.10', 'LDAPS 636'])],
      [hop('radius', 'server', 'RADIUS', ['10.40.0.20'])]
    ]),
    'web-filter': diagram('FGT-SCHOOL', [lan('Students', '10.70.0.0/24')], [net()]),
    antivirus: diagram('FGT-OFFICE', [lan('Office', '10.80.0.0/24')], [net()]),
    'ips-app-control': diagram('FGT-DC', [net()], [
      [hop('inside', 'server', 'Server and users', ['10.90.0.0/24', 'server 10.90.0.10'], '', ['port1'])]
    ]),
    'ssl-inspection': diagram('FGT-OFFICE', [lan('Office', '10.95.0.0/24')], [net()]),
    'fortianalyzer-logging': diagram('FGT-HQ', [lan('LAN', '10.96.0.0/24')], [
      net(),
      [hop('faz', 'server', 'FortiAnalyzer', ['10.50.0.5'], '', ['port2'])]
    ]),
    'ipsec-redundant': diagram('FGT-HQ', [lan('HQ LAN', '10.1.0.0/24')], [
      [hop('pri', 'router', 'Branch primary', ['198.51.100.5'], 'to-Br-pri', ['wan1', '203.0.113.10'])],
      [hop('bak', 'router', 'Branch backup', ['198.51.100.99'], 'to build', ['wan2', '192.0.2.10'])]
    ]),
    'conserve-mode': diagram('FGT-EDGE', [], [], ['memory use steady at 80%'])
  };

  root.FGT_LAB_DIAGRAMS = diagrams;
  if (typeof module !== 'undefined' && module.exports) module.exports = diagrams;
})(typeof window !== 'undefined' ? window : globalThis);
