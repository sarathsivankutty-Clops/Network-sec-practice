(function (root) {
  'use strict';

  // Only the tables and fields the labs use. Names and defaults follow the FortiOS 8.0 CLI reference.
  // type: string | int | ints | ip | ipmask | enum | list. ref: value must name an entry (id or name) there.
  const on = (def) => ({ type: 'enum', values: ['enable', 'disable'], default: def });
  const str = (def) => ({ type: 'string', default: def });
  const ip = (def) => ({ type: 'ip', default: def });
  const mask = () => ({ type: 'ipmask', default: '0.0.0.0 0.0.0.0' });
  const int = (min, max, def) => ({ type: 'int', min, max, default: def });
  const pick = (values, def) => ({ type: 'enum', values, default: def });
  const many = (values) => ({ type: 'list', values });
  const list = (ref, also) => ({ type: 'list', ref, also });
  const one = (ref, also) => ({ type: 'string', ref, also });

  const INTF = ['system interface', 'vpn ipsec phase1-interface'];
  const ADDR = ['firewall address', 'firewall vip'];
  const DHGRP = { type: 'ints', values: [1, 2, 5, 14, 15, 16, 19, 20, 21], default: [20] };
  const AVPROTO = { single: true, fields: { 'av-scan': pick(['disable', 'block', 'monitor'], 'disable') } };

  const SCHEMA = {
    'system global': {
      single: true,
      fields: {
        hostname: str(),
        'av-failopen': pick(['pass', 'off', 'one-shot'], 'pass'),
        'memory-use-threshold-extreme': int(70, 97, 95),
        'memory-use-threshold-red': int(70, 97, 88),
        'memory-use-threshold-green': int(70, 97, 82)
      }
    },
    'system interface': {
      key: 'string',
      fields: { ip: mask(), alias: str(), allowaccess: many(['ping', 'https', 'ssh', 'http', 'fabric', 'snmp', 'telnet']), role: pick(['lan', 'wan', 'dmz', 'undefined'], 'undefined'), status: pick(['up', 'down'], 'up') }
    },
    'system dhcp server': {
      key: 'int',
      required: ['interface'],
      fields: { interface: one('system interface'), 'default-gateway': ip('0.0.0.0'), netmask: ip('0.0.0.0'), 'dns-service': pick(['local', 'default', 'specify'], 'specify'), status: on('enable') },
      children: { 'ip-range': { key: 'int', required: ['start-ip', 'end-ip'], fields: { 'start-ip': { type: 'ip' }, 'end-ip': { type: 'ip' } } } }
    },
    'system ha': {
      single: true,
      fields: {
        mode: pick(['standalone', 'a-a', 'a-p'], 'standalone'), 'group-id': int(0, 1023, 0), 'group-name': str(), password: str(),
        hbdev: { type: 'list' }, priority: int(0, 255, 128), override: on('disable'), 'session-pickup': on('disable'), monitor: list('system interface')
      }
    },
    'system sdwan': {
      single: true,
      fields: { status: on('disable') },
      children: {
        zone: { key: 'string', fields: {} },
        members: { key: 'int', required: ['interface'], fields: { interface: one(INTF), gateway: ip('0.0.0.0') } },
        'health-check': { key: 'string', required: ['server'], fields: { server: str(), protocol: pick(['ping', 'http', 'dns'], 'ping'), members: { type: 'ints' } } },
        service: {
          key: 'int', ordered: true,
          fields: { name: str(), mode: pick(['manual', 'priority', 'sla', 'load-balance'], 'manual'), dst: list(ADDR, ['all']), src: list(ADDR, ['all']), 'priority-members': { type: 'ints' } }
        }
      }
    },
    'firewall address': { key: 'string', fields: { subnet: mask() } },
    'firewall vip': {
      key: 'string',
      required: ['extip', 'mappedip', 'extintf'],
      fields: { extip: { type: 'ip' }, mappedip: { type: 'ip' }, extintf: one('system interface', ['any']), portforward: on('disable'), protocol: pick(['tcp', 'udp'], 'tcp'), extport: int(1, 65535), mappedport: int(1, 65535) }
    },
    'firewall ippool': { key: 'string', required: ['startip', 'endip'], fields: { type: pick(['overload'], 'overload'), startip: { type: 'ip' }, endip: { type: 'ip' } } },
    'firewall policy': {
      key: 'int',
      ordered: true,
      required: ['srcintf', 'dstintf', 'srcaddr', 'dstaddr', 'service'],
      fields: {
        name: str(),
        srcintf: list(INTF, ['any', 'virtual-wan-link']),
        dstintf: list(INTF, ['any', 'virtual-wan-link']),
        srcaddr: list('firewall address', ['all']),
        dstaddr: list(ADDR, ['all']),
        service: many(['ALL', 'HTTP', 'HTTPS', 'DNS', 'SSH', 'PING', 'RDP']),
        schedule: str('always'),
        action: pick(['accept', 'deny'], 'deny'),
        nat: on('disable'),
        ippool: on('disable'),
        poolname: list('firewall ippool'),
        groups: list('user group'),
        'inspection-mode': pick(['flow', 'proxy'], 'flow'),
        'utm-status': on('disable'),
        'ssl-ssh-profile': { ...one('firewall ssl-ssh-profile', ['no-inspection', 'certificate-inspection', 'deep-inspection']), default: 'no-inspection' },
        'webfilter-profile': one('webfilter profile'),
        'av-profile': one('antivirus profile'),
        'ips-sensor': one('ips sensor'),
        'application-list': one('application list'),
        logtraffic: pick(['all', 'utm', 'disable'], 'utm'),
        status: on('enable')
      }
    },
    'firewall ssl-ssh-profile': {
      key: 'string',
      fields: { caname: str('Fortinet_CA_SSL') },
      children: { https: { single: true, fields: { status: pick(['disable', 'certificate-inspection', 'deep-inspection'], 'certificate-inspection') } } }
    },
    'router static': {
      key: 'int',
      oneOf: ['device', 'sdwan-zone'],
      fields: { dst: mask(), gateway: ip('0.0.0.0'), device: one(INTF), 'sdwan-zone': many(['virtual-wan-link']), distance: int(1, 255, 10), priority: int(1, 65535, 1), status: on('enable') }
    },
    'vpn ipsec phase1-interface': {
      key: 'string',
      required: ['interface', 'psksecret'],
      fields: {
        interface: one('system interface'), 'ike-version': pick(['1', '2'], '2'), peertype: pick(['any', 'one', 'peer'], 'peer'),
        'remote-gw': ip('0.0.0.0'), psksecret: str(), proposal: many(['des-sha1', 'aes128-sha1', 'aes128-sha256', 'aes256-sha256', 'aes128gcm-prfsha256', 'aes256gcm-prfsha384', 'chacha20poly1305-prfsha256']),
        dhgrp: DHGRP, dpd: pick(['disable', 'on-idle', 'on-demand'], 'on-demand'), monitor: list('vpn ipsec phase1-interface')
      }
    },
    'vpn ipsec phase2-interface': {
      key: 'string',
      required: ['phase1name'],
      fields: { phase1name: one('vpn ipsec phase1-interface'), proposal: many(['des-sha1', 'aes128-sha1', 'aes128-sha256', 'aes256-sha256', 'aes128gcm', 'aes256gcm', 'chacha20poly1305']), dhgrp: DHGRP, 'src-subnet': mask(), 'dst-subnet': mask(), 'auto-negotiate': on('disable') }
    },
    'user ldap': {
      key: 'string',
      required: ['server', 'dn'],
      fields: { server: str(), cnid: str('cn'), dn: str(), type: pick(['simple', 'anonymous', 'regular'], 'simple'), username: str(), password: str(), secure: pick(['disable', 'starttls', 'ldaps'], 'disable'), port: int(1, 65535, 389) }
    },
    'user radius': { key: 'string', required: ['server', 'secret'], fields: { server: str(), secret: str() } },
    'user group': { key: 'string', fields: { 'group-type': pick(['firewall', 'fsso-service'], 'firewall'), member: list(['user ldap', 'user radius']) } },
    'webfilter urlfilter': {
      key: 'int',
      fields: { name: str() },
      children: { entries: { key: 'int', required: ['url'], fields: { url: str(), type: pick(['simple', 'regex', 'wildcard'], 'simple'), action: pick(['exempt', 'block', 'allow', 'monitor'], 'exempt'), status: on('enable') } } }
    },
    'webfilter profile': { key: 'string', fields: { 'feature-set': pick(['flow', 'proxy'], 'flow') }, children: { web: { single: true, fields: { 'urlfilter-table': int(0, 4294967295, 0) } } } },
    'antivirus profile': { key: 'string', fields: { 'feature-set': pick(['flow', 'proxy'], 'flow') }, children: { http: AVPROTO, ftp: AVPROTO, smtp: AVPROTO } },
    'ips sensor': {
      key: 'string',
      fields: { 'scan-botnet-connections': pick(['disable', 'block', 'monitor'], 'disable') },
      children: { entries: { key: 'int', ordered: true, fields: { severity: many(['info', 'low', 'medium', 'high', 'critical']), status: pick(['default', 'enable', 'disable'], 'default'), action: pick(['pass', 'block', 'reset', 'default'], 'default') } } }
    },
    'application list': { key: 'string', fields: { 'other-application-log': on('disable') }, children: { entries: { key: 'int', ordered: true, fields: { category: { type: 'ints' }, action: pick(['pass', 'block', 'reset'], 'block') } } } },
    'ips global': { single: true, fields: { 'fail-open': on('disable') } },
    'log fortianalyzer setting': { single: true, fields: { status: on('disable'), server: str(), 'upload-option': pick(['store-and-upload', 'realtime', '1-minute', '5-minute'], '5-minute'), reliable: on('disable'), 'enc-algorithm': pick(['high-medium', 'high', 'low'], 'high') } }
  };

  root.FGTLab = root.FGTLab || {};
  root.FGTLab.ConfigSchema = SCHEMA;
  if (typeof module !== 'undefined' && module.exports) module.exports = SCHEMA;
})(typeof window !== 'undefined' ? window : globalThis);
