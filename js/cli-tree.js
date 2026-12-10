(function (root) {
  'use strict';

  const FLOW_FILTER_FIELDS = {
    clear: { desc: 'Clear debug flow filter', action: 'debug.flow.filter.clear' },
    addr: { desc: 'Filter by source or destination IP', arg: { name: 'ip', type: 'ip', desc: 'IPv4 address' }, action: 'debug.flow.filter.addr' },
    saddr: { desc: 'Filter by source IP', arg: { name: 'ip', type: 'ip', desc: 'Source IPv4 address' }, action: 'debug.flow.filter.saddr' },
    daddr: { desc: 'Filter by destination IP', arg: { name: 'ip', type: 'ip', desc: 'Destination IPv4 address' }, action: 'debug.flow.filter.daddr' },
    proto: { desc: 'Filter by protocol (1=ICMP, 6=TCP, 17=UDP)', arg: { name: 'proto', type: 'int', desc: 'Protocol number' }, action: 'debug.flow.filter.proto' },
    port: { desc: 'Filter by source or destination port', arg: { name: 'port', type: 'int', desc: 'Port number' }, action: 'debug.flow.filter.port' },
    sport: { desc: 'Filter by source port', arg: { name: 'port', type: 'int', desc: 'Source port' }, action: 'debug.flow.filter.sport' },
    dport: { desc: 'Filter by destination port', arg: { name: 'port', type: 'int', desc: 'Destination port' }, action: 'debug.flow.filter.dport' }
  };

  const SESSION_FILTER_FIELDS = {
    clear: { desc: 'Clear session filter', action: 'sys.session.filter.clear' },
    src: { desc: 'Filter by source IP', arg: { name: 'ip', type: 'ip', desc: 'Source IPv4 address' }, action: 'sys.session.filter.src' },
    dst: { desc: 'Filter by destination IP', arg: { name: 'ip', type: 'ip', desc: 'Destination IPv4 address' }, action: 'sys.session.filter.dst' },
    sport: { desc: 'Filter by source port', arg: { name: 'port', type: 'int', desc: 'Source port' }, action: 'sys.session.filter.sport' },
    dport: { desc: 'Filter by destination port', arg: { name: 'port', type: 'int', desc: 'Destination port' }, action: 'sys.session.filter.dport' },
    proto: { desc: 'Filter by IP protocol number', arg: { name: 'proto', type: 'int', desc: 'Protocol number' }, action: 'sys.session.filter.proto' },
    policy: { desc: 'Filter by firewall policy ID', arg: { name: 'id', type: 'int', desc: 'Policy ID' }, action: 'sys.session.filter.policy' }
  };

  const IKE_LOG_FILTER_FIELDS = {
    clear: { desc: 'Clear IKE log filter (7.4.1+)', action: 'vpn.ike.logfilter.clear' },
    list: { desc: 'Show active IKE log filter', action: 'vpn.ike.logfilter.list' },
    'rem-addr4': { desc: 'Filter by remote peer IPv4 (7.4.1+)', arg: { name: 'ip', type: 'ip', desc: 'Remote peer IP' }, action: 'vpn.ike.logfilter.remAddr4' },
    'loc-addr4': { desc: 'Filter by local gateway IPv4', arg: { name: 'ip', type: 'ip', desc: 'Local gateway IP' }, action: 'vpn.ike.logfilter.locAddr4' },
    name: { desc: 'Filter by Phase 1 tunnel name (7.4.x)', arg: { name: 'tunnel', type: 'string', desc: 'Phase 1 tunnel name' }, action: 'vpn.ike.logfilter.name' }
  };

  const COMMAND_TREE = {
    diagnose: {
      desc: 'Diagnostic and troubleshooting commands',
      children: {
        debug: {
          desc: 'Real-time debug controls',
          children: {
            enable: { desc: 'Enable console debug output', action: 'debug.enable' },
            disable: { desc: 'Disable console debug output', action: 'debug.disable' },
            reset: { desc: 'Stop and reset all debug flags', action: 'debug.reset' },
            console: {
              desc: 'Debug console formatting',
              children: {
                timestamp: {
                  desc: 'Toggle console timestamps',
                  children: {
                    enable: { desc: 'Enable timestamps in debug output', action: 'debug.console.timestamp.enable' },
                    disable: { desc: 'Disable timestamps in debug output', action: 'debug.console.timestamp.disable' }
                  }
                }
              }
            },
            flow: {
              desc: 'Packet flow trace',
              children: {
                filter: {
                  desc: 'Configure or display flow trace filter',
                  action: 'debug.flow.filter.show',
                  children: FLOW_FILTER_FIELDS
                },
                show: {
                  desc: 'Flow output display options',
                  children: {
                    'function-name': {
                      desc: 'Show kernel function names',
                      children: {
                        enable: { desc: 'Enable function names in flow trace', action: 'debug.flow.show.fn.enable' },
                        disable: { desc: 'Disable function names in flow trace', action: 'debug.flow.show.fn.disable' }
                      }
                    },
                    iprope: {
                      desc: 'Show internal policy checks',
                      children: {
                        enable: { desc: 'Enable iprope policy detail', action: 'debug.flow.show.iprope.enable' },
                        disable: { desc: 'Disable iprope policy detail', action: 'debug.flow.show.iprope.disable' }
                      }
                    }
                  }
                },
                trace: {
                  desc: 'Start or stop flow trace',
                  children: {
                    start: {
                      desc: 'Trace next N matching packets',
                      arg: { name: 'count', type: 'int', desc: 'Number of packets (e.g. 10)', optional: true },
                      action: 'debug.flow.trace.start'
                    },
                    stop: { desc: 'Stop active flow trace', action: 'debug.flow.trace.stop' }
                  }
                }
              }
            },
            application: {
              desc: 'Daemon debug output',
              children: {
                ike: {
                  desc: 'IPsec IKE daemon debug (-1 all, 0 off)',
                  arg: { name: 'level', type: 'string', desc: '-1 (all) or 0 (off)' },
                  action: 'debug.app.ike'
                },
                sslvpn: {
                  desc: 'SSL VPN daemon debug',
                  arg: { name: 'level', type: 'string', desc: '-1 or 0' },
                  action: 'debug.app.unsupported'
                },
                fnbamd: {
                  desc: 'Auth daemon debug',
                  arg: { name: 'level', type: 'string', desc: '-1 or 0' },
                  action: 'debug.app.unsupported'
                }
              }
            },
            crashlog: {
              desc: 'Daemon crash log',
              children: {
                read: { desc: 'Read crashlog entries', action: 'debug.crashlog.read' }
              }
            },
            rating: { desc: 'FortiGuard web-filter rating status', action: 'debug.rating' }
          }
        },
        sniffer: {
          desc: 'Built-in packet capture',
          children: {
            packet: {
              desc: "Capture packets: <intf|any> '<filter>' <verbose> [count] [ts]",
              arg: { name: 'snifferArgs', type: 'rest', desc: "<intf|any> ['<filter>'] [verbose] [count] [ts]" },
              action: 'sniffer.packet'
            }
          }
        },
        sys: {
          aliases: ['system'],
          desc: 'System diagnostics',
          children: {
            session: {
              desc: 'Firewall session table',
              children: {
                filter: {
                  desc: 'Set or show session filter',
                  action: 'sys.session.filter.show',
                  children: SESSION_FILTER_FIELDS
                },
                list: { desc: 'List sessions matching current filter', action: 'sys.session.list' },
                clear: { desc: 'Delete sessions matching current filter (DISRUPTIVE)', action: 'sys.session.clear' },
                stat: { desc: 'Show session table counters', action: 'sys.session.stat' }
              }
            },
            top: { desc: 'Top CPU/memory processes', action: 'sys.top' },
            ha: {
              desc: 'High Availability diagnostics',
              children: {
                checksum: {
                  desc: 'HA configuration checksums',
                  children: {
                    cluster: { desc: 'Show cluster checksums', action: 'sys.ha.checksum' }
                  }
                }
              }
            },
            sdwan: {
              desc: 'SD-WAN diagnostics (7.4.4+ syntax)',
              children: {
                service4: { desc: 'Show IPv4 SD-WAN rules (7.4.4+)', action: 'sys.sdwan.service' },
                'health-check': { desc: 'Show SD-WAN SLA health checks', arg: { name: 'rest', type: 'rest', desc: '[name]', optional: true }, action: 'sys.sdwan.health' },
                member: { desc: 'Show SD-WAN members', action: 'sys.sdwan.member' }
              }
            }
          }
        },
        vpn: {
          desc: 'VPN diagnostics',
          children: {
            ike: {
              desc: 'IPsec Phase 1 / IKE diagnostics',
              children: {
                gateway: {
                  desc: 'IKE Phase 1 gateways',
                  children: {
                    list: {
                      desc: 'List Phase 1 IKE gateways',
                      arg: { name: 'rest', type: 'rest', desc: '[name <phase1>]', optional: true },
                      action: 'vpn.ike.gateway.list'
                    }
                  }
                },
                status: { desc: 'IKE daemon summary counts', action: 'vpn.ike.status' },
                log: {
                  desc: 'IKE debug log filter (FortiOS 7.4.1+)',
                  children: {
                    filter: {
                      desc: 'Configure or show IKE log filter',
                      action: 'vpn.ike.logfilter.list',
                      children: IKE_LOG_FILTER_FIELDS
                    }
                  }
                }
              }
            },
            tunnel: {
              desc: 'IPsec Phase 2 tunnel SAs',
              children: {
                list: {
                  desc: 'List Phase 2 IPsec SAs and selectors',
                  arg: { name: 'rest', type: 'rest', desc: '[name <tunnel>]', optional: true },
                  action: 'vpn.tunnel.list'
                }
              }
            },
            ipsec: {
              desc: 'IPsec crypto engine counters',
              children: {
                status: { desc: 'Show NP/CP/software IPsec counters', action: 'vpn.ipsec.status' }
              }
            }
          }
        },
        ip: {
          desc: 'IP stack diagnostics',
          children: {
            arp: {
              desc: 'ARP table diagnostics',
              children: {
                list: { desc: 'List kernel ARP table', action: 'ip.arp.list' }
              }
            },
            route: {
              desc: 'Kernel routing table',
              children: {
                list: { desc: 'List kernel FIB routes', action: 'router.kernel' }
              }
            },
            proute: {
              desc: 'Policy route lookup',
              children: {
                match: { desc: 'Match a policy route', arg: { name: 'rest', type: 'rest', desc: '<dst> <src> <iif> <proto> <dport> <sport>' }, action: 'ip.proute.match' }
              }
            },
            rtcache: {
              desc: 'Route cache',
              children: {
                list: { desc: 'List route cache entries', action: 'ip.rtcache.list' }
              }
            },
            address: {
              desc: 'Interface IP addresses',
              children: {
                list: { desc: 'List interface IP addresses', action: 'ip.address.list' }
              }
            }
          }
        },
        firewall: {
          desc: 'Firewall data-plane diagnostics',
          children: {
            auth: {
              desc: 'Authenticated firewall users',
              children: { list: { desc: 'List authenticated users', action: 'firewall.auth.list' } }
            },
            iprope: {
              desc: 'Kernel policy/DNAT table',
              children: {
                list: {
                  desc: 'Dump internal policy table',
                  arg: { name: 'group', type: 'string', desc: 'Optional group (e.g. 100004, 100000)', optional: true },
                  action: 'firewall.iprope.list'
                }
              }
            },
            ippool: {
              desc: 'Runtime IP pool state',
              children: {
                list: { desc: 'List IP pools and usage', action: 'firewall.ippool.list' }
              }
            },
            proute: {
              desc: 'Policy routes in data plane',
              children: {
                list: { desc: 'List policy routes', action: 'firewall.proute.list' }
              }
            }
          }
        },
        netlink: {
          desc: 'Kernel netlink interface info',
          children: {
            interface: {
              desc: 'Kernel interface indexes',
              children: {
                list: {
                  desc: 'List interfaces with dev/oif index',
                  arg: { name: 'name', type: 'string', desc: 'Optional interface name', optional: true },
                  action: 'netlink.interface.list'
                }
              }
            }
          }
        },
        test: {
          desc: 'Test daemons and servers',
          children: {
            authserver: {
              desc: 'Test a remote authentication server',
              children: { ldap: { desc: 'Test an LDAP login: <server> <user> <password>', arg: { name: 'rest', type: 'rest', desc: '<server> <user> <password>' }, action: 'test.authserver.ldap' } }
            }
          }
        },
        hardware: {
          desc: 'Hardware diagnostics',
          children: {
            sysinfo: {
              desc: 'System memory and conserve state',
              children: {
                conserve: { desc: 'Show conserve mode thresholds', action: 'hardware.conserve' },
                memory: { desc: 'Show kernel memory areas', action: 'hardware.memory' }
              }
            },
            deviceinfo: {
              desc: 'Hardware device information',
              children: {
                nic: { desc: 'Show detailed NIC information', arg: { name: 'name', type: 'string', desc: '<interface>' }, action: 'hardware.deviceinfo.nic' }
              }
            }
          }
        }
      }
    },
    get: {
      desc: 'Display runtime system and routing state',
      children: {
        system: {
          aliases: ['sys'],
          desc: 'System status and interfaces',
          children: {
            status: { desc: 'Firmware, serial, operation mode, HA mode', action: 'get.system.status' },
            interface: {
              desc: 'Interface IPs and link state',
              action: 'get.system.interface',
              children: {
                physical: {
                  desc: 'Physical interfaces only',
                  arg: { name: 'name', type: 'string', desc: 'Optional interface name', optional: true },
                  action: 'get.system.interface.physical'
                }
              }
            },
            arp: { desc: 'Summary ARP table', action: 'get.system.arp' },
            performance: {
              desc: 'CPU and memory summary',
              children: {
                status: { desc: 'Show CPU, memory, session averages', action: 'get.system.perf' }
              }
            },
            ha: {
              desc: 'HA status',
              children: {
                status: { desc: 'Show HA cluster status', action: 'get.system.ha' }
              }
            }
          }
        },
        hardware: {
          desc: 'Hardware information',
          children: {
            nic: { desc: 'Show detailed NIC information', arg: { name: 'name', type: 'string', desc: '<interface>' }, action: 'get.hardware.nic' }
          }
        },
        router: {
          desc: 'Routing information',
          children: {
            info: {
              desc: 'Routing table and protocol views',
              children: {
                'routing-table': {
                  desc: 'RIB routing table',
                  children: {
                    all: { desc: 'Show active routes from all protocols', action: 'router.table.all' },
                    database: { desc: 'Show all learned routes including inactive', action: 'router.table.database' },
                    details: {
                      desc: 'Best route lookup for one IP',
                      arg: { name: 'ip', type: 'ip', desc: 'Destination IPv4 address' },
                      action: 'router.table.details'
                    },
                    static: { desc: 'Show active static routes', action: 'router.table.static' },
                    connected: { desc: 'Show directly connected routes', action: 'router.table.connected' }
                  }
                },
                kernel: { desc: 'Show kernel forwarding table (FIB)', action: 'router.kernel' },
                ospf: { desc: 'OSPF information', children: { status: { desc: 'Show OSPF process status', action: 'router.ospf.status' } } },
                bgp: { desc: 'BGP information', children: { summary: { desc: 'Show BGP neighbor summary', action: 'router.bgp.summary' } } }
              }
            }
          }
        },
        vpn: {
          desc: 'VPN summary views',
          children: {
            ipsec: {
              desc: 'IPsec VPN summary',
              children: {
                tunnel: {
                  desc: 'IPsec tunnel status',
                  children: {
                    summary: { desc: 'Summary of IPsec tunnels', action: 'vpn.ipsec.summary' },
                    details: { desc: 'Detailed IPsec tunnel counters', action: 'vpn.tunnel.list' }
                  }
                }
              }
            }
          }
        }
      }
    },
    show: {
      desc: 'Display configuration blocks',
      children: {
        firewall: {
          desc: 'Firewall configuration',
          children: {
            policy: {
              desc: 'Show firewall policies',
              arg: { name: 'id', type: 'int', desc: 'Optional policy ID', optional: true },
              action: 'show.firewall.policy'
            },
            vip: {
              desc: 'Show Virtual IP (DNAT) config',
              arg: { name: 'name', type: 'string', desc: 'Optional VIP name', optional: true },
              action: 'show.firewall.vip'
            },
            ippool: {
              desc: 'Show IP pool (SNAT) config',
              arg: { name: 'name', type: 'string', desc: 'Optional IP pool name', optional: true },
              action: 'show.firewall.ippool'
            },
            'ssl-ssh-profile': {
              desc: 'Show SSL/SSH inspection profiles',
              arg: { name: 'name', type: 'string', desc: 'Optional profile name', optional: true },
              action: 'show.firewall.sslssh'
            }
          }
        },
        router: {
          desc: 'Router configuration',
          children: {
            static: { desc: 'Show configured static routes', action: 'show.router.static' }
          }
        },
        system: {
          aliases: ['sys'],
          desc: 'System configuration',
          children: {
            global: { desc: 'Show global settings', action: 'show.system.global' },
            ha: { desc: 'Show HA configuration', action: 'show.system.ha' },
            sdwan: { desc: 'Show SD-WAN configuration', action: 'show.system.sdwan' },
            interface: {
              desc: 'Show interface configuration',
              arg: { name: 'name', type: 'string', desc: 'Optional interface name', optional: true },
              action: 'show.system.interface'
            }
          }
        },
        user: {
          desc: 'User configuration',
          children: {
            ldap: { desc: 'Show LDAP servers', action: 'show.user.ldap' },
            group: { desc: 'Show user groups', action: 'show.user.group' }
          }
        },
        webfilter: {
          desc: 'Web filter configuration',
          children: {
            profile: { desc: 'Show web filter profiles', action: 'show.webfilter.profile' },
            urlfilter: { desc: 'Show URL filter tables', action: 'show.webfilter.urlfilter' }
          }
        },
        vpn: {
          desc: 'VPN configuration',
          children: {
            ipsec: {
              desc: 'IPsec Phase 1 / Phase 2 config',
              children: {
                'phase1-interface': {
                  aliases: ['phase1'],
                  desc: 'Show Phase 1 tunnel config',
                  arg: { name: 'name', type: 'string', desc: 'Optional tunnel name', optional: true },
                  action: 'show.vpn.phase1'
                },
                'phase2-interface': {
                  aliases: ['phase2'],
                  desc: 'Show Phase 2 selector config',
                  arg: { name: 'name', type: 'string', desc: 'Optional phase2 name', optional: true },
                  action: 'show.vpn.phase2'
                }
              }
            }
          }
        }
      }
    },
    execute: {
      desc: 'Run operational tools (ping, traceroute)',
      children: {
        log: {
          desc: 'Log viewing',
          children: { display: { desc: 'Display filtered logs', action: 'exec.log.display' } }
        },
        ping: {
          desc: 'Send ICMP echo from FortiGate',
          arg: { name: 'target', type: 'string', desc: 'IP address or FQDN' },
          action: 'exec.ping'
        },
        traceroute: {
          desc: 'Trace route from FortiGate',
          arg: { name: 'target', type: 'string', desc: 'IP address or FQDN' },
          action: 'exec.traceroute'
        }
      }
    },
    clear: { desc: 'Clear terminal screen (lab utility)', action: 'util.clear' }
  };

  function tokenize(rawInput) {
    const tokens = [];
    let current = '';
    let quote = null;

    for (let i = 0; i < rawInput.length; i += 1) {
      const ch = rawInput[i];
      if (quote) {
        if (ch === quote) {
          quote = null;
        } else {
          current += ch;
        }
        continue;
      }
      if (ch === '\'' || ch === '"') {
        quote = ch;
        continue;
      }
      if (/\s/.test(ch)) {
        if (current) {
          tokens.push(current);
          current = '';
        }
        continue;
      }
      current += ch;
    }
    if (current) tokens.push(current);
    return tokens;
  }

  function splitPipe(rawInput) {
    let quote = null;
    for (let i = 0; i < rawInput.length; i += 1) {
      const ch = rawInput[i];
      if (quote) {
        if (ch === quote) quote = null;
        continue;
      }
      if (ch === '\'' || ch === '"') {
        quote = ch;
        continue;
      }
      if (ch === '|') {
        return {
          cmdPart: rawInput.slice(0, i).trim(),
          pipePart: rawInput.slice(i + 1).trim()
        };
      }
    }
    return { cmdPart: rawInput.trim(), pipePart: '' };
  }

  function parsePipeFilter(pipePart) {
    if (!pipePart) return null;
    const tokens = tokenize(pipePart);
    if (!tokens.length || tokens[0].toLowerCase() !== 'grep') return null;
    const flags = tokens.filter((t) => t.startsWith('-'));
    const terms = tokens.slice(1).filter((t) => !t.startsWith('-'));
    return {
      term: terms[0] || '',
      contextBlock: flags.includes('-f'),
      caseInsensitive: flags.includes('-i')
    };
  }

  // Every command in the FortiOS CLI Reference; consulted only where COMMAND_TREE has no better answer.
  const DOCUMENTED_TREE = root.FGT_FORTIOS_TREE || require('../data/fortios-tree.js');

  function matchChildKey(children, rawToken) {
    const token = rawToken.toLowerCase();
    const keys = Object.keys(children);
    const exact = keys.find((key) => {
      if (key.toLowerCase() === token) return true;
      const aliases = children[key].aliases || [];
      return aliases.includes(token);
    });
    if (exact) return { status: 'exact', key: exact };

    const matches = keys.filter((key) => {
      if (key.toLowerCase().startsWith(token)) return true;
      const aliases = children[key].aliases || [];
      return aliases.some((alias) => alias.startsWith(token));
    });

    if (matches.length === 1) return { status: 'prefix', key: matches[0] };
    if (matches.length > 1) return { status: 'ambiguous', candidates: matches };
    return { status: 'none' };
  }

  function isValidIp(value) {
    const parts = value.split('.');
    if (parts.length !== 4) return false;
    return parts.every((part) => /^\d{1,3}$/.test(part) && Number(part) <= 255);
  }

  function checkVersionDrift(tokens) {
    if (tokens.length < 4) return null;
    const lower = tokens.map((t) => t.toLowerCase());
    if ('diagnose'.startsWith(lower[0]) && 'vpn'.startsWith(lower[1]) && 'ike'.startsWith(lower[2]) && lower[3] === 'log-filter') {
      const sub = lower[4] || '';
      if (sub === 'dst-addr4') {
        return {
          message: "FortiOS 7.4.1+ syntax error: 'diagnose vpn ike log-filter dst-addr4' was replaced in 7.4.1+. Use 'diagnose vpn ike log filter rem-addr4 <ip>'."
        };
      }
      if (sub === 'clear') {
        return {
          message: "FortiOS 7.4.1+ syntax error: use 'diagnose vpn ike log filter clear' (space instead of hyphen)."
        };
      }
      return {
        message: "FortiOS 7.4.1+ syntax error: 'diagnose vpn ike log-filter' was replaced by 'diagnose vpn ike log filter <option>'."
      };
    }
    if ('diagnose'.startsWith(lower[0]) && ('system'.startsWith(lower[1]) || lower[1] === 'sys') && 'sdwan'.startsWith(lower[2]) && lower[3] === 'service') {
      return {
        message: "FortiOS 7.4.4+ syntax error (also on 8.0): 'diagnose sys sdwan service' was renamed to 'diagnose sys sdwan service4'."
      };
    }
    return null;
  }

  function validateArg(argSpec, value) {
    if (argSpec.type === 'ip' && !isValidIp(value)) {
      return `Invalid IPv4 address '${value}'. Expected format like 10.10.1.50.`;
    }
    if (argSpec.type === 'int' && !/^-?\d+$/.test(value)) {
      return `Expected a number for <${argSpec.name}>, got '${value}'.`;
    }
    return null;
  }

  const paramSlots = (params) => (params || '').match(/<[^>]*>|\[[^\]]*\]|[^\s<[]+/g) || [];

  // The reference types every parameter as a string, so only self-describing placeholder names are checked.
  function slotError(slot, value) {
    const name = slot.slice(1, -1).toLowerCase();
    if (['integer', 'number'].includes(name) && !/^(-?\d+|0x[0-9a-f]+)$/i.test(value)) {
      return `Expected a number for ${slot}, got '${value}'.`;
    }
    if (['xxx.xxx.xxx.xxx', 'ipv4-address', 'ip'].includes(name) && !isValidIp(value) && !value.includes(':')) {
      return `Invalid IPv4 address '${value}'.`;
    }
    return null;
  }

  function parseDocumented(tokens, pipePart) {
    let node = { children: DOCUMENTED_TREE };
    const resolvedTokens = [];
    for (const token of tokens) {
      const match = node.children ? matchChildKey(node.children, token) : { status: 'none' };
      if (match.status !== 'exact' && match.status !== 'prefix') break;
      node = node.children[match.key];
      resolvedTokens.push(match.key);
    }
    const resolvedPrefix = resolvedTokens.join(' ');
    const rest = tokens.slice(resolvedTokens.length);
    const slots = paramSlots(node.params);
    const extra = (node.params || '').includes('...') ? undefined : rest[slots.length];
    if (rest.length && (!slots.length || extra !== undefined)) {
      const token = extra === undefined ? rest[0] : extra;
      return { status: 'unknown', token, resolvedPrefix, message: `Command parse error before '${token}' (Unknown action 0)` };
    }
    const argError = rest.map((value, i) => slotError(slots[i] || '', value)).find(Boolean);
    if (argError) return { status: 'invalid-arg', resolvedPrefix, message: argError };
    if (!rest.length && (node.params || '').startsWith('<')) {
      return { status: 'incomplete', resolvedPrefix, expected: node.params };
    }
    if (node.params === undefined) {
      return { status: 'incomplete', resolvedPrefix, expected: Object.keys(node.children || {}).join(' | ') };
    }
    return {
      status: 'ok',
      action: 'doc',
      canonical: resolvedPrefix,
      resolvedTokens,
      args: { rest },
      pipe: parsePipeFilter(pipePart),
      versionTip: null
    };
  }

  const isHandCommand = (path) => Boolean(path.split(' ')
    .reduce((node, word) => node && node.children && node.children[word], { children: COMMAND_TREE })?.action);

  function chooseParse(hand, documented) {
    if (hand.status === 'ok' || hand.status === 'invalid-arg') return hand;
    // The hand tree knows this very command, so its argument error stands.
    if (documented.canonical === hand.resolvedPrefix && isHandCommand(hand.resolvedPrefix)) return hand;
    if (documented.status === 'ok') return documented;
    if (hand.status === 'unknown' && ['incomplete', 'invalid-arg'].includes(documented.status)) return documented;
    return hand;
  }

  function parseCommand(rawInput, { documented = true } = {}) {
    const { cmdPart, pipePart } = splitPipe(rawInput || '');
    const rawTokens = tokenize(cmdPart);
    if (!rawTokens.length) return { status: 'empty' };

    const drift = checkVersionDrift(rawTokens);
    if (drift) {
      return {
        status: 'version-error',
        message: drift.message,
        resolvedPrefix: rawTokens.slice(0, 3).join(' ')
      };
    }
    const hand = parseHand(rawTokens, pipePart);
    return documented ? chooseParse(hand, parseDocumented(rawTokens, pipePart)) : hand;
  }

  function parseHand(tokens, pipePart) {
    const versionTip = null;

    let currentChildren = COMMAND_TREE;
    let currentNode = null;
    const resolvedTokens = [];

    for (let i = 0; i < tokens.length; i += 1) {
      const token = tokens[i];
      if (currentChildren) {
        const match = matchChildKey(currentChildren, token);
        if (match.status === 'exact' || match.status === 'prefix') {
          currentNode = currentChildren[match.key];
          resolvedTokens.push(match.key);
          currentChildren = currentNode.children || null;
          continue;
        }
        if (match.status === 'ambiguous') {
          return {
            status: 'ambiguous',
            token,
            candidates: match.candidates,
            resolvedPrefix: resolvedTokens.join(' ')
          };
        }
      }

      if (currentNode && currentNode.arg) {
        const remaining = tokens.slice(i);
        if (currentNode.arg.type === 'rest') {
          return {
            status: 'ok',
            action: currentNode.action,
            canonical: resolvedTokens.join(' '),
            resolvedTokens,
            args: { [currentNode.arg.name]: remaining },
            pipe: parsePipeFilter(pipePart),
            versionTip
          };
        }
        if (remaining.length > 1) {
          return {
            status: 'unknown',
            token: remaining[1],
            resolvedPrefix: resolvedTokens.join(' '),
            message: `Unexpected extra argument '${remaining[1]}'.`
          };
        }
        const err = validateArg(currentNode.arg, remaining[0]);
        if (err) {
          return { status: 'invalid-arg', message: err, resolvedPrefix: resolvedTokens.join(' ') };
        }
        return {
          status: 'ok',
          action: currentNode.action,
          canonical: `${resolvedTokens.join(' ')} ${remaining[0]}`,
          resolvedTokens,
          args: { [currentNode.arg.name]: remaining[0] },
          pipe: parsePipeFilter(pipePart),
          versionTip
        };
      }

      return {
        status: 'unknown',
        token,
        resolvedPrefix: resolvedTokens.join(' '),
        message: `Command parse error before '${token}' (Unknown action 0)`
      };
    }

    if (currentNode && currentNode.action) {
      if (currentNode.arg && !currentNode.arg.optional) {
        return {
          status: 'incomplete',
          resolvedPrefix: resolvedTokens.join(' '),
          expected: `<${currentNode.arg.name}> (${currentNode.arg.desc})`
        };
      }
      return {
        status: 'ok',
        action: currentNode.action,
        canonical: resolvedTokens.join(' '),
        resolvedTokens,
        args: {},
        pipe: parsePipeFilter(pipePart),
        versionTip
      };
    }

    return {
      status: 'incomplete',
      resolvedPrefix: resolvedTokens.join(' '),
      expected: currentChildren ? Object.keys(currentChildren).join(' | ') : ''
    };
  }

  // Hand keys come first and win; documented keys fill the gaps.
  const mergeChildren = (hand, documented) => (hand || documented ? { ...hand, ...documented, ...hand } : null);

  function matchForHelp(merged, handChildren, token) {
    const match = matchChildKey(merged, token);
    if (match.status !== 'ambiguous' || !handChildren) return match;
    const handMatch = matchChildKey(handChildren, token);
    return handMatch.status === 'exact' || handMatch.status === 'prefix' ? handMatch : match;
  }

  const matchesPartial = (children, key, partial) => !partial
    || key.toLowerCase().startsWith(partial)
    || (children[key].aliases || []).some((alias) => alias.startsWith(partial));

  function walkForHelp(rawInput) {
    const cleaned = (rawInput || '').replace(/\?+$/, '');
    const endsWithSpace = /\s$/.test(cleaned) || cleaned.trim() === '';
    const tokens = tokenize(cleaned);
    const searchTokens = endsWithSpace ? tokens : tokens.slice(0, -1);
    const partial = endsWithSpace ? '' : (tokens[tokens.length - 1] || '').toLowerCase();

    let hand = { children: COMMAND_TREE };
    let documented = { children: DOCUMENTED_TREE };
    let currentChildren = mergeChildren(hand.children, documented.children);
    const resolved = [];

    for (const token of searchTokens) {
      const match = currentChildren ? matchForHelp(currentChildren, hand && hand.children, token) : { status: 'none' };
      if (match.status !== 'exact' && match.status !== 'prefix') {
        const takesArgs = documented && documented.params && !(hand && hand.arg);
        if (!takesArgs && !currentChildren) break;
        if (!takesArgs) return { status: 'none', resolved, partial };
        const argCount = searchTokens.length - resolved.length;
        return { status: 'ok', resolved, currentChildren: null, hand, documented, partial, argCount };
      }
      resolved.push(match.key);
      hand = hand && hand.children && hand.children[match.key];
      documented = documented && documented.children && documented.children[match.key];
      currentChildren = mergeChildren(hand && hand.children, documented && documented.children);
    }

    return { status: 'ok', resolved, currentChildren, hand, documented, partial };
  }

  function getHelp(rawInput) {
    const walked = walkForHelp(rawInput);
    if (walked.status !== 'ok') {
      return { status: 'none', prefix: walked.resolved.join(' '), options: [] };
    }

    const { currentChildren, hand, documented, partial, argCount = 0 } = walked;
    const options = Object.keys(currentChildren || {})
      .filter((key) => matchesPartial(currentChildren, key, partial))
      .map((key) => ({ token: key, desc: currentChildren[key].desc }));
    if (!partial && hand && hand.arg) {
      options.push({ token: `<${hand.arg.name}>`, desc: hand.arg.desc });
    } else if (!partial && documented && paramSlots(documented.params)[argCount]) {
      options.push({ token: paramSlots(documented.params)[argCount], desc: 'Parameter' });
    }

    return { status: 'ok', prefix: walked.resolved.join(' '), options };
  }

  function autocomplete(rawInput) {
    const cleaned = rawInput || '';
    const endsWithSpace = /\s$/.test(cleaned);
    const walked = walkForHelp(cleaned);
    if (walked.status !== 'ok' || !walked.currentChildren) {
      return { status: 'none', completed: cleaned, candidates: [] };
    }

    let keys = Object.keys(walked.currentChildren)
      .filter((key) => matchesPartial(walked.currentChildren, key, walked.partial));
    // A word only the hand tree knows by that prefix keeps completing to it.
    const handChildren = (walked.hand && walked.hand.children) || {};
    const handKeys = keys.filter((key) => handChildren[key]);
    if (walked.partial && handKeys.length === 1) keys = handKeys;

    if (!keys.length) return { status: 'none', completed: cleaned, candidates: [] };
    if (keys.length === 1 && (!endsWithSpace || !walked.partial)) {
      const base = walked.resolved.concat([keys[0]]).join(' ');
      return { status: 'completed', completed: `${base} `, candidates: keys };
    }

    return { status: 'ambiguous', completed: cleaned, candidates: keys };
  }

  function normalizeCommand(rawInput) {
    const parsed = parseCommand(rawInput);
    if (parsed.status !== 'ok') return (rawInput || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (parsed.args.snifferArgs) {
      return `${parsed.canonical} ${parsed.args.snifferArgs.join(' ')}`.trim();
    }
    if (parsed.args.rest) {
      return `${parsed.canonical} ${parsed.args.rest.join(' ')}`.trim();
    }
    return parsed.canonical;
  }

  const CLITree = {
    COMMAND_TREE,
    tokenize,
    parseCommand,
    getHelp,
    autocomplete,
    normalizeCommand
  };

  root.FGTLab = root.FGTLab || {};
  root.FGTLab.CLITree = CLITree;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = CLITree;
  }
})(typeof window !== 'undefined' ? window : globalThis);
