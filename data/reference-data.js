// Auto-generated from fortigate_cli_dataset.json for offline file:// compatibility.
(function (root) {
  'use strict';
  const DATASET = {
  "meta": {
    "target_version": "FortiOS 7.4.x",
    "built": "2026-12-01",
    "rules": "Only commands/output found in the cited sources. 'not found' marks gaps. Output excerpts are short and copied from the sources; explanations are paraphrased.",
    "source_tiers": {
      "official_docs": "docs.fortinet.com 7.4.0",
      "fortinet_community_kb": "community.fortinet.com (Fortinet staff KB articles)"
    },
    "unofficial_sources_used": []
  },
  "commands": [
    {
      "command": "get system status",
      "category": "system",
      "purpose": "Shows firmware build, serial, license and database versions, operation mode, HA mode and last reboot reason.",
      "when_to_use": "First command on any unit; check firmware match between HA peers, licence validity or an unexpected reboot.",
      "key_parameters": [],
      "sample_output": [
        "Version: FortiGate-VM64-KVM v7.2.6,build1575,230926 (GA.F)",
        "Serial-Number: FGVM01xxxx10000000",
        "License Status: Valid",
        "Operation Mode: NAT",
        "Virtual domain configuration: disable",
        "Current HA mode: standalone",
        "System time: Sun Jan 7 10:56:23 2024",
        "Last reboot reason: warm reboot"
      ],
      "how_to_read_it": "Version/build must match on HA peers. License Status should be Valid. Operation Mode NAT vs Transparent changes how routing applies. Last reboot reason explains unplanned restarts.",
      "common_faults": [
        "License Status not Valid: FortiGuard services stop working",
        "Different Version on HA members: cluster will not sync (see HA scenario)"
      ],
      "related_commands": [
        "get system performance status",
        "get system ha status"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/technical-tip-explaining-get-system-status-command-output-154964",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet",
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-how-to-troubleshoot-ha-synchronization-issue-using-gui-and-cli-on-fortigate-fortiproxy-95628"
      ],
      "version_notes": []
    },
    {
      "command": "get system performance status",
      "category": "system",
      "purpose": "Shows CPU, memory, network, session-count and session-setup-rate averages plus uptime.",
      "when_to_use": "Slowness, high CPU or memory alarms, or a check before deeper debugging.",
      "key_parameters": [],
      "sample_output": [
        "CPU states: 1% user 0% system 0% nice 99% idle 0% iowait 0% irq 0% softirq",
        "CPU0 states: 1% user 0% system 0% nice 99% idle 0% iowait 0% irq 0% softirq",
        "Memory: 2004540k total, 586528k used (29%), 1418012k free (71%)",
        "Average network usage: 1 / 0 kbps in 1 minute, 0 / 0 kbps in 10 minutes, 0 / 0 kbps in 30 minutes",
        "Average sessions: 25 sessions in 1 minute, 25 sessions in 10 minutes, 25 sessions in 30 minutes",
        "Uptime: 0 days,  23 hours,  41 minutes"
      ],
      "how_to_read_it": "Watch idle % (low idle = CPU pressure; split user/system/softirq to see if it is daemons or packet processing) and Memory used %. Compare session averages with normal baseline.",
      "common_faults": [
        "Memory used very high: risk of conserve mode",
        "High softirq/system with low user: traffic load rather than a daemon"
      ],
      "related_commands": [
        "diagnose sys top",
        "diagnose hardware sysinfo conserve",
        "diagnose sys session stat"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/initial-troubleshooting-of-high-memory-utilization-issues-conserve-mode-96838",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": []
    },
    {
      "command": "diagnose sys top [<seconds> [<max_lines> [<iterations>]]]",
      "category": "system",
      "purpose": "Live list of the processes using the most CPU and memory.",
      "when_to_use": "CPU is high and you need the daemon responsible (e.g. ipsengine, wad, miglogd).",
      "key_parameters": [
        "<seconds>: refresh delay, default 5",
        "<max_lines>: processes listed, default 20",
        "diagnose sys top-all: same view per thread",
        "keys: q quit, p sort by CPU, m sort by memory"
      ],
      "sample_output": [
        "Run Time: 86 days, 0 hours and 10 minutes",
        "0U, 0N, 0S, 100I, 0WA, 0HI, 0SI, 0ST; 3040T, 2437F",
        "bcm.user 93 S < 3.1 0.4",
        "httpsd 18922 S 1.5 0.5",
        "newcli 20195 R 0.1 0.1",
        "cmdbsvr 115 S 0.0 0.8"
      ],
      "how_to_read_it": "Line 2: U user, S system, I idle, WA io-wait, HI/SI hardware/software interrupts, ST steal; T total and F free memory in MB. Process lines: name, PID, state (R run, S sleep, Z zombie, D disk sleep), CPU %, memory %.",
      "common_faults": [
        "One process pinned near 100% CPU: that daemon is the cause",
        "Z (zombie) state on a daemon: process problem",
        "High SI with idle processes: interrupt/packet load"
      ],
      "related_commands": [
        "diagnose sys top-all",
        "diagnose sys mpstat <n>",
        "diagnose sys process pidof <daemon>",
        "diagnose sys kill 11 <pid>"
      ],
      "caution": "Exit with q or Ctrl+C. Killing a process (diagnose sys kill) is disruptive.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/232929/troubleshooting-high-cpu-usage",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": [
        "Sort keys differ between sources: the 7.4 Admin Guide lists p/m; the 7.4 CLI cheat sheet lists Shift+C/Shift+M."
      ]
    },
    {
      "command": "diagnose hardware sysinfo conserve",
      "category": "system",
      "purpose": "Shows conserve-mode state, total RAM and the memory thresholds that trigger conserve mode.",
      "when_to_use": "Unit stops inspecting or accepting new sessions; logs mention conserve mode.",
      "key_parameters": [],
      "sample_output": [
        "memory conserve mode: off",
        "total RAM: 1917 MB",
        "memory used: 1028 MB 53% of total RAM",
        "memory freeable: 323 MB 16% of total RAM",
        "memory used + freeable threshold extreme: 1821 MB 95% of total RAM",
        "memory used threshold red: 1687 MB 88% of total RAM",
        "memory used threshold green: 1572 MB 82% of total RAM"
      ],
      "how_to_read_it": "conserve mode should be off. Compare memory used % against the red/extreme thresholds. Total RAM under 2000 MB marks a 2 GB model.",
      "common_faults": [
        "memory conserve mode: on: unit is protecting itself; find the memory-heavy process with diagnose sys top"
      ],
      "related_commands": [
        "get system performance status",
        "diagnose sys top",
        "diagnose debug crashlog read"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-ssl-vpn-troubleshooting-92346",
        "https://community.fortinet.com/fortigate-3/initial-troubleshooting-of-high-memory-utilization-issues-conserve-mode-96838"
      ],
      "version_notes": [
        "7.6.0+: SSL VPN not supported on physical models with 2 GB RAM or less; this command is the documented way to check RAM."
      ]
    },
    {
      "command": "diagnose debug crashlog read",
      "category": "system",
      "purpose": "Lists daemon crashes and conserve-mode events with timestamps.",
      "when_to_use": "Unexplained reboots, daemon restarts, conserve mode, or tunnel/service flaps.",
      "key_parameters": [],
      "sample_output": "not found",
      "how_to_read_it": "Look for entries whose timestamps match the incident.",
      "common_faults": [
        "Repeated crashes of one daemon"
      ],
      "related_commands": [
        "diagnose sys top",
        "execute tac report"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet",
        "https://community.fortinet.com/fortigate-3/initial-troubleshooting-of-high-memory-utilization-issues-conserve-mode-96838",
        "https://community.fortinet.com/fortigate-3/troubleshooting-ipsec-site-to-site-tunnel-connectivity-97517"
      ],
      "version_notes": []
    },
    {
      "command": "diagnose hardware deviceinfo nic <interface>",
      "category": "system",
      "purpose": "Shows detailed NIC information and counters for one interface.",
      "when_to_use": "Errors, drops, speed/duplex problems or link flaps on a physical port.",
      "key_parameters": [
        "<interface>: port name",
        "get hardware nic <interface>: equivalent"
      ],
      "sample_output": "not found",
      "how_to_read_it": "Not found in the sources: no sample output to annotate.",
      "common_faults": [],
      "related_commands": [
        "get system interface physical",
        "diagnose netlink interface list"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet",
        "https://community.fortinet.com/fortigate-3/troubleshooting-ipsec-site-to-site-tunnel-connectivity-97517"
      ],
      "version_notes": []
    },
    {
      "command": "get system interface [physical]",
      "category": "interfaces",
      "purpose": "Summary of interfaces with IP addressing and status.",
      "when_to_use": "Confirm an interface is up and has the expected IP.",
      "key_parameters": [
        "physical: show physical interfaces only",
        "get sys interface transceiver: optics"
      ],
      "sample_output": "not found",
      "how_to_read_it": "Not found in the sources: no sample output to annotate.",
      "common_faults": [],
      "related_commands": [
        "diagnose ip address list",
        "show system interface <name>"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": []
    },
    {
      "command": "show system interface <name>",
      "category": "interfaces",
      "purpose": "Shows the configuration of an interface, including allowaccess.",
      "when_to_use": "Management access (ping/SSH/HTTPS) to a FortiGate interface fails.",
      "key_parameters": [],
      "sample_output": [
        "config system interface",
        "    edit \"port1\"",
        "        set vdom \"root\"",
        "        set ip 192.168.182.108 255.255.254.0",
        "        set allowaccess ping https ssh http telnet",
        "        set type physical"
      ],
      "how_to_read_it": "allowaccess must list the protocol being used to reach the FortiGate.",
      "common_faults": [
        "Protocol missing from allowaccess: debug flow shows iprope_in_check() check failed, drop"
      ],
      "related_commands": [
        "diagnose debug flow",
        "show system admin <user>"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-basic-fortigate-connectivity-diagnostics-94884",
        "https://community.fortinet.com/fortigate-3/common-drop-reasons-when-using-diagnose-debug-flow-commands-for-troubleshooting-and-possible-solutions-92826"
      ],
      "version_notes": []
    },
    {
      "command": "diagnose ip arp list",
      "category": "interfaces",
      "purpose": "Lists the ARP table with interface, neighbour IP/MAC and entry state.",
      "when_to_use": "Next hop unreachable, wrong gateway MAC, VLAN or switch-port problems.",
      "key_parameters": [
        "get system arp: summary view",
        "diagnose ip arp flush <interface>: clears ARP entries on one interface",
        "diagnose ip arp delete <interface> <ip>: deletes one ARP entry",
        "execute clear system arp table: clears the entire ARP cache"
      ],
      "sample_output": [
        "index=34 ifname=root x.x.x.x 00:00:00:00:00:00 state=00000040 use=181994 confirm=187994 update=181994 ref=2",
        "index=7 ifname=wan2 x.x.x.x 00:00:00:00:00:00 state=00000008 use=3 confirm=2480 update=179 ref=583",
        "index=5 ifname=wan1 x.x.x.x 00:00:00:00:00:00 state=00000002 use=32 confirm=670 update=212 ref=6"
      ],
      "how_to_read_it": "index/ifname: interface. state: hex ARP state. use/confirm/update: centiseconds since last use, confirmation and state change. ref: times used for egress. (IPs/MACs masked in the source.)",
      "common_faults": [
        "MAC 00:00:00:00:00:00 or missing entry for the gateway: ARP not resolving (wrong VLAN, switch port or gateway)"
      ],
      "related_commands": [
        "get system arp",
        "diagnose ip arp flush <interface>",
        "diagnose ip arp delete <interface> <ip>",
        "execute clear system arp table",
        "diagnose sniffer packet any 'arp' 4 0 l"
      ],
      "caution": "Flushing or clearing the ARP cache (diagnose ip arp flush <interface> / execute clear system arp table) briefly affects forwarding until entries relearn.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/technical-tip-diagnostic-arp-command-information-94832",
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-basic-fortigate-connectivity-diagnostics-94884",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": [
        "The state-value table in the source is an image; mapping not reproduced here (not found as text)."
      ]
    },
    {
      "command": "diagnose netlink interface list [<name>]",
      "category": "interfaces",
      "purpose": "Kernel view of interfaces with their index numbers, MTU and flags.",
      "when_to_use": "Map an interface index seen in session/route/debug output (dev=, oif=, zone) to a name.",
      "key_parameters": [],
      "sample_output": [
        "if=port1 family=00 type=1 index=3 mtu=1500 link=0 master=0"
      ],
      "how_to_read_it": "index= is the number used by dev= in session lists and oif= in kernel routes.",
      "common_faults": [
        "Policy shows a zone index that differs from the interface index: stale index (see 'iprope_in_check() check failed on policy 0')"
      ],
      "related_commands": [
        "diagnose sys session list",
        "get router info kernel"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortigate-session-table-information-98621",
        "https://community.fortinet.com/fortigate-3/common-drop-reasons-when-using-diagnose-debug-flow-commands-for-troubleshooting-and-possible-solutions-92826"
      ],
      "version_notes": []
    },
    {
      "command": "diagnose netlink brctl name host <switch-name>",
      "category": "interfaces",
      "purpose": "Shows the MAC/forwarding table of a software switch.",
      "when_to_use": "Hosts on a hardware/software switch cannot reach each other.",
      "key_parameters": [
        "diagnose netlink brctl list: list switches"
      ],
      "sample_output": "not found",
      "how_to_read_it": "Not found in the sources.",
      "common_faults": [],
      "related_commands": [
        "diagnose ip arp list"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": []
    },
    {
      "command": "get router info routing-table all",
      "category": "routing",
      "purpose": "Shows the active (best) routes from all protocols.",
      "when_to_use": "Traffic leaves the wrong interface or there is no route to a destination.",
      "key_parameters": [
        "all | database | details <ip> | bgp | ospf | static | connected",
        "get router info routing-table details <ip>: route lookup for one destination"
      ],
      "sample_output": [
        "Routing table for VRF=0",
        "S*      0.0.0.0/0 [1/0] via 172.31.0.1, MPLS [1/0]via 192.168.2.1, port1 [1/0] via 192.168.122.1, port2",
        "S       1.2.3.4/32 [10/0] via 172.16.100.81, VLAN100",
        "C       10.10.2.0/24 is directly connected, hub",
        "O       10.10.10.0/24 [110/101] via 192.168.2.1, port1, 01:54:18",
        "B       192.168.0.0/24 [20/0] via 172.31.0.1, MPLS, 00:31:43"
      ],
      "how_to_read_it": "Code letter = source (S static, C connected, O OSPF, B BGP, * candidate default). [distance/metric]. Multiple 'via' on one prefix = ECMP. Most specific prefix wins; ties go to lower distance, then lower priority.",
      "common_faults": [
        "Destination missing: no route, debug flow shows no route / packet dropped",
        "Source subnet has no route back via ingress interface: reverse path check fail",
        "Expected route only in 'database' output: it lost to a better route"
      ],
      "related_commands": [
        "get router info routing-table database",
        "get router info kernel",
        "diagnose firewall proute list"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/139692/routing-concepts",
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-basic-fortigate-connectivity-diagnostics-94884",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": []
    },
    {
      "command": "get router info routing-table database",
      "category": "routing",
      "purpose": "Shows all learned routes, including inactive ones, before RIB selection.",
      "when_to_use": "A route is configured but not used.",
      "key_parameters": [],
      "sample_output": [
        "S    *> 0.0.0.0/0 [1/0] via 172.31.0.1, MPLS",
        "     *>           [1/0] via 192.168.2.1, port1",
        "O    *> 10.10.10.0/24 [110/101] via 192.168.2.1, port1, 02:10:17",
        "O       172.31.0.0/30 [110/201] via 192.168.2.1, port1, 00:47:36",
        "C    *> 172.31.0.0/30 is directly connected, MPLS"
      ],
      "how_to_read_it": "'*>' marks the selected route. Entries without '*>' are learned but not installed (here OSPF 172.31.0.0/30 loses to the connected route).",
      "common_faults": [
        "Route present without '*>': beaten by a lower distance route or its interface/gateway is down"
      ],
      "related_commands": [
        "get router info routing-table all"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/139692/routing-concepts",
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-basic-fortigate-connectivity-diagnostics-94884"
      ],
      "version_notes": []
    },
    {
      "command": "get router info kernel  (equivalent: diagnose ip route list)",
      "category": "routing",
      "purpose": "Shows the kernel FIB that is actually used to forward packets.",
      "when_to_use": "RIB looks correct but forwarding does not; check what the kernel holds.",
      "key_parameters": [
        "diagnose ipv6 route list / get router info6 kernel for IPv6"
      ],
      "sample_output": [
        "tab=254 vf=0 scope=0 type=1 proto=11 prio=0 0.0.0.0/0.0.0.0/0->0.0.0.0/0 pref=0.0.0.0",
        "        gwy=172.31.0.1 flag=04 hops=0 oif=31(MPLS)",
        "        gwy=192.168.2.1 flag=04 hops=0 oif=3(port1)",
        "tab=254 vf=0 scope=0 type=1 proto=11 prio=0 0.0.0.0/0.0.0.0/0->1.2.3.4/32 pref=0.0.0.0 gwy=172.16.100.81 dev=20(VLAN100)"
      ],
      "how_to_read_it": "tab 254 unicast / 255 multicast; vf = VDOM index; type 1 unicast, 6 blackhole, 7 unreachable; proto 11 ZebOS, 14 FortiOS, 15/17 HA; prio lower is preferred; gwy and dev/oif = next hop and egress interface.",
      "common_faults": [
        "type=6 blackhole matching the destination: traffic intentionally dropped (e.g. VPN down)"
      ],
      "related_commands": [
        "get router info routing-table all"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/139692/routing-concepts",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": []
    },
    {
      "command": "diagnose firewall proute list",
      "category": "routing",
      "purpose": "Lists policy routes and SD-WAN rules as installed in the data plane, with hit counts.",
      "when_to_use": "Traffic ignores the routing table (policy route / SD-WAN rule takes precedence).",
      "key_parameters": [
        "diagnose ip proute match <dst> <src> <in-intf> <proto> <dport> [<sport>]: test which policy route matches"
      ],
      "sample_output": [
        "list route policy info(vf=root):",
        "id=2133196801(0x7f260001) vwl_service=1(DataCenter) vwl_mbr_seq=1 2 dscp_tag=0xff 0xff flags=0x40 order-addr tos=0x00 tos_mask=0x00 protocol=0 sport=0-65535 iif=0 dport=1-65535 oif=48(R150) oif=50(R160)",
        "destination(1): 10.100.11.0-10.100.11.255",
        "source wildcard(1): 0.0.0.0/0.0.0.0",
        "hit_count=0 last_used=2021-04-22 10:25:10"
      ],
      "how_to_read_it": "vwl_service = SD-WAN rule; oif list = egress order; hit_count increasing confirms the rule is used. Policy routes are evaluated before the FIB.",
      "common_faults": [
        "hit_count stays 0: rule never matched (check source/destination/protocol)",
        "Policy route gateway set to a FortiGate's own interface IP: iprope_in_check() check failed, drop"
      ],
      "related_commands": [
        "diagnose sys sdwan service4",
        "get router info routing-table all"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/818746/sd-wan-related-diagnose-command-examples",
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-basic-fortigate-connectivity-diagnostics-94884",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": []
    },
    {
      "command": "diagnose sys sdwan health-check [<name>]",
      "category": "routing",
      "purpose": "Shows SD-WAN performance SLA probe state, loss, latency and jitter per member.",
      "when_to_use": "SD-WAN steers traffic to an unexpected link or a link is marked dead.",
      "key_parameters": [
        "<name>: one health check"
      ],
      "sample_output": [
        "Health Check(ping):",
        "Seq(1 R150): state(alive), packet-loss(0.000%) latency(0.100), jitter(0.017) sla_map=0x0",
        "Seq(2 R160): state(dead), packet-loss(100.000%) sla_map=0x0"
      ],
      "how_to_read_it": "state(alive/dead) per member; loss/latency/jitter compared with SLA targets; sla_map shows which SLAs are met.",
      "common_faults": [
        "state(dead), 100% loss: probe target unreachable over that member; member removed from rules"
      ],
      "related_commands": [
        "diagnose sys sdwan member",
        "diagnose sys sdwan service4",
        "diagnose sys link-monitor status"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/818746/sd-wan-related-diagnose-command-examples",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": [
        "Cheat sheet lists the command as 'diagnose sys sdwan health-check status'; Admin Guide example uses 'diagnose sys sdwan health-check'."
      ]
    },
    {
      "command": "diagnose sys sdwan member",
      "category": "routing",
      "purpose": "Lists SD-WAN members with gateway, priority, weight and load-balance counters.",
      "when_to_use": "Verify SD-WAN membership and load-balancing state.",
      "key_parameters": [],
      "sample_output": [
        "Member(1): interface: R150, gateway: 10.100.1.1 2000:10:100:1::1, priority: 0 1024, weight: 33",
        "    Session count: 15",
        "Member(2): interface: R160, gateway: 10.100.1.5 2000:10:100:1::5, priority: 0 1024, weight: 66",
        "    Session count: 1"
      ],
      "how_to_read_it": "Check each expected interface is listed with the right gateway; weights/volume/spillover lines depend on load-balance mode.",
      "common_faults": [
        "Egress-overbps=1: member exceeded its spillover threshold"
      ],
      "related_commands": [
        "diagnose sys sdwan health-check"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/818746/sd-wan-related-diagnose-command-examples",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": []
    },
    {
      "command": "diagnose sys sdwan service4  (7.4.3 and earlier: diagnose sys sdwan service)",
      "category": "routing",
      "purpose": "Shows SD-WAN rules in the control plane with member order and selection.",
      "when_to_use": "Traffic matching an SD-WAN rule uses the wrong member.",
      "key_parameters": [
        "service6 for IPv6"
      ],
      "sample_output": [
        "Service(1): Address Mode(IPV4) flags=0x200",
        "    Gen(1), TOS(0x0/0x0), Protocol(0: 1->65535), Mode(auto), link-cost-factor(latency), link-cost-threshold(10), heath-check(ping)",
        "    Members(2):",
        "      1: Seq_num(2 R160), alive, latency: 0.066, selected",
        "      2: Seq_num(1 R150), alive, latency: 0.093",
        "    Dst address(1):",
        "          10.100.21.0-10.100.21.255"
      ],
      "how_to_read_it": "Mode shows rule strategy; members are listed in preference order; 'selected' marks the member(s) in use; 'alive' reflects health check.",
      "common_faults": [
        "Preferred member shown dead or not selected: SLA failing on that link"
      ],
      "related_commands": [
        "diagnose firewall proute list",
        "diagnose sys sdwan health-check"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/818746/sd-wan-related-diagnose-command-examples",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": [
        "7.4.4+: renamed to 'diagnose sys sdwan service4' / 'service6'. 7.4.3 and earlier: 'diagnose sys sdwan service'."
      ]
    },
    {
      "command": "show firewall policy [<id>]  (e.g. show firewall policy | grep ssl.root -f)",
      "category": "firewall",
      "purpose": "Shows firewall policy configuration.",
      "when_to_use": "Check interfaces, addresses, groups, NAT and logging on the policy that should match.",
      "key_parameters": [
        "| grep <text> -f: show whole policy blocks that contain the text"
      ],
      "sample_output": [
        "config firewall policy",
        "edit 7",
        "set name \"SSLVPN\"",
        "set srcintf \"ssl.root\"",
        "set dstintf \"port2\"",
        "set action accept",
        "set srcaddr \"all\"",
        "set dstaddr \"10.218.0.0_24\"",
        "set service \"ALL\"",
        "set groups \"Local_Group\""
      ],
      "how_to_read_it": "Verify srcintf/dstintf, addresses, service, groups and NAT match the flow; policies are evaluated top-down.",
      "common_faults": [
        "No policy matches the flow: implicit deny, debug flow 'Denied by forward policy check'",
        "User not in the policy's group: SSL VPN traffic hits implicit deny"
      ],
      "related_commands": [
        "diagnose debug flow",
        "diagnose firewall iprope list"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-ssl-vpn-troubleshooting-92346",
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-basic-fortigate-connectivity-diagnostics-94884"
      ],
      "version_notes": []
    },
    {
      "command": "diagnose firewall iprope list [<group>]",
      "category": "firewall",
      "purpose": "Dumps FortiGate's internal (kernel) policy table.",
      "when_to_use": "Policy looks right in config but traffic does not match it.",
      "key_parameters": [],
      "sample_output": [
        "policy index=417 uuid_idx=3565 action=accept",
        "flag (8012029): log redir auth nids_raw master pol_stats",
        "schedule(always)",
        "zone(1): 59 -> zone(1): 0",
        "source(1): 10.100.100.1-10.100.100.254, uuid_idx=3625,",
        "user group(1): 43",
        "service(1):",
        "[0:0x0:0/(0,65535)->(0,65535)] flags:0 helper:auto"
      ],
      "how_to_read_it": "zone(n): x -> zone(n): y are interface indexes (compare with diagnose netlink interface list). source/dest show resolved address ranges.",
      "common_faults": [
        "zone index differs from current interface index: policy references a stale interface, traffic fails with policy 0"
      ],
      "related_commands": [
        "diagnose netlink interface list",
        "diagnose debug flow show iprope enable"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/common-drop-reasons-when-using-diagnose-debug-flow-commands-for-troubleshooting-and-possible-solutions-92826",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": []
    },
    {
      "command": "config firewall vip / config firewall ippool: set arp-reply {enable|disable}",
      "category": "firewall",
      "purpose": "Controls whether FortiGate answers ARP for VIP or IP pool addresses.",
      "when_to_use": "Upstream device cannot reach a VIP, or an IP conflict with another device.",
      "key_parameters": [
        "arp-reply enable (default)"
      ],
      "sample_output": [
        "id=65308 trace_id=5 func=iprope_dnat_check line=5480 msg=\"in-[port3], out-[]\"",
        "id=65308 trace_id=5 func=get_new_addr line=1274 msg=\"find DNAT: IP-187.10.10.11, port-80\"",
        "id=65308 trace_id=5 func=__iprope_check_one_dnat_policy line=5435 msg=\"matched policy-1, act=accept, vip=1, flag=100, sflag=2000000\""
      ],
      "how_to_read_it": "In debug flow, 'find DNAT' and 'matched policy-N ... vip=1' confirm the VIP was hit.",
      "common_faults": [
        "No 'find DNAT' line: VIP not matched (wrong external IP/interface/port)",
        "Static route gateway equal to a VIP/IP pool address: FortiGate treats it as local, iprope_in_check() check failed, drop"
      ],
      "related_commands": [
        "diagnose debug flow",
        "diagnose sys session list"
      ],
      "caution": "Changing arp-reply affects live traffic.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/technical-tip-arp-reply-setting-in-virtual-ip-ip-pool-94856",
        "https://community.fortinet.com/fortigate-3/common-drop-reasons-when-using-diagnose-debug-flow-commands-for-troubleshooting-and-possible-solutions-92826"
      ],
      "version_notes": [
        "6.4.9-6.4.15 / 7.0.1-7.0.12 / 7.2.0-7.2.5 / 7.4.0: VIP/IP pool addresses not always treated as local; reverted in 7.2.6 and 7.4.1 (treated as local again)."
      ]
    },
    {
      "command": "diagnose firewall ippool list  |  show firewall vip [<name>]",
      "category": "firewall",
      "purpose": "Inspects runtime IP pool state and configured Virtual IPs (DNAT).",
      "when_to_use": "Wrong SNAT/DNAT address, VIP not matching, or IP pool port exhaustion.",
      "key_parameters": [
        "diagnose firewall ippool list: runtime IP pool mappings",
        "show firewall vip [<name>]: VIP config (external/mapped IP, extintf, portforward)",
        "diagnose firewall iprope list 100000: kernel DNAT/VIP table"
      ],
      "sample_output": "not found",
      "how_to_read_it": "Verify extintf, extip, mappedip, and portforward match the incoming flow; pair with 'diagnose debug flow' to confirm 'find DNAT' and 'vip=1'.",
      "common_faults": [
        "VIP extintf set to wrong interface or 'any' conflict: DNAT never hits",
        "IP pool exhausted: new SNAT sessions fail"
      ],
      "related_commands": [
        "diagnose debug flow",
        "diagnose sys session list",
        "diagnose firewall iprope list"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": [
        "There is no 'diagnose firewall vip list' command; use 'show firewall vip' for config and 'diagnose firewall iprope list 100000' for kernel DNAT entries."
      ]
    },
    {
      "command": "diagnose firewall shaper traffic-shaper list",
      "category": "firewall",
      "purpose": "Lists shared traffic shapers with configured and current bandwidth and drop counters.",
      "when_to_use": "Debug flow shows 'Denied by quota check' or throughput is capped.",
      "key_parameters": [
        "diagnose firewall shaper per-ip-shaper list",
        "diagnose firewall shaper traffic-shaper stats"
      ],
      "sample_output": [
        "name guarantee-100kbps",
        "maximum-bandwidth 131072 KB/sec",
        "guaranteed-bandwidth 12 KB/sec",
        "current-bandwidth 0 B/sec",
        "priority 2",
        "packets dropped 2172",
        "bytes dropped 831821"
      ],
      "how_to_read_it": "Run repeatedly: increasing 'packets dropped' shows the shaper is discarding traffic.",
      "common_faults": [
        "Drop counter rising: shaper threshold exceeded"
      ],
      "related_commands": [
        "diagnose debug flow"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/common-drop-reasons-when-using-diagnose-debug-flow-commands-for-troubleshooting-and-possible-solutions-92826",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": []
    },
    {
      "command": "diagnose sys session filter <option> <value>",
      "category": "session",
      "purpose": "Sets the filter used by session list and session clear.",
      "when_to_use": "Before listing or clearing sessions; unfiltered output can be millions of lines.",
      "key_parameters": [
        "clear",
        "src / dst",
        "sport / dport",
        "proto",
        "policy",
        "vd",
        "negate",
        "7.2+: vd-name, sintf, dintf, nsrc, nport, proto-state, session-state1/2, ext-src, ext-dst"
      ],
      "sample_output": [
        "diagnose sys session filter <options>",
        "clear       clear session filter",
        "dport       dest port",
        "dst         dest ip address",
        "policy      policy id",
        "proto       protocol number",
        "src         source ip address",
        "vd          index of virtual domain. -1 matches all"
      ],
      "how_to_read_it": "Running 'diagnose sys session filter' with no argument shows the active filter.",
      "common_faults": [],
      "related_commands": [
        "diagnose sys session list",
        "diagnose sys session clear"
      ],
      "caution": "A leftover filter silently limits later list/clear commands; always start with 'diagnose sys session filter clear'.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortigate-session-table-information-98621",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": [
        "7.2.x+: more filter options (see key_parameters)."
      ]
    },
    {
      "command": "diagnose sys session list",
      "category": "session",
      "purpose": "Shows full details of sessions that match the current filter.",
      "when_to_use": "Check whether a session exists, which policy it matched, NAT applied, offload, and its state.",
      "key_parameters": [
        "get system session list: one line per session",
        "diagnose sys session stat: counters",
        "get system session status: total count"
      ],
      "sample_output": [
        "session info: proto=6 proto_state=01 duration=142250 expire=3596 timeout=3600 flags=00000000",
        "state=local",
        "statistic(bytes/packets/allow_err): org=9376719/61304/1 reply=3930213/32743/1 tuples=2",
        "orgin->sink: org out->post, reply pre->in dev=13->0/0->13 gwy=0.0.0.0/10.5.27.238",
        "hook=out dir=org act=noop 10.5.27.238:16844->173.243.132.165:514(0.0.0.0:0)",
        "hook=in dir=reply act=noop 173.243.132.165:514->10.5.27.238:16844(0.0.0.0:0)",
        "misc=0 policy_id=0 auth_info=0 chk_client_info=0 vd=0"
      ],
      "how_to_read_it": "proto_state for TCP: 2nd digit 1 established, 2 SYN_SENT, 3 SYN/SYN-ACK, 4 FIN_WAIT, 5 TIME_WAIT; UDP 0 no reply / 1 reply seen. policy_id = matched policy. hook=... act=snat/dnat lines show NAT: address in brackets is the translated value. dev=in->out interface indexes. state flags: npu offloaded, dirty, may-dirty, local, synced, etc.",
      "common_faults": [
        "TCP stuck at proto_state=02 (SYN_SENT): no reply from server or return path",
        "Reply packet count 0: asymmetric routing or server not answering",
        "'dirty' flag: session must be re-evaluated (route/policy change)",
        "Unexpected act=snat address: wrong IP pool or NAT on the policy"
      ],
      "related_commands": [
        "diagnose sys session filter",
        "diagnose netlink interface list",
        "diagnose sys vd list"
      ],
      "caution": "Read-only, but unfiltered on a busy unit floods the console.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortigate-session-table-information-98621",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": []
    },
    {
      "command": "diagnose sys session clear",
      "category": "session",
      "purpose": "Deletes all sessions matching the current filter (or every session if no filter).",
      "when_to_use": "After config changes that only apply to new sessions (profiles, helpers, routes) or to remove a stale session.",
      "key_parameters": [
        "Use only after setting a filter"
      ],
      "sample_output": "not found",
      "how_to_read_it": "No output on success; confirm with diagnose sys session list.",
      "common_faults": [],
      "related_commands": [
        "diagnose sys session filter",
        "diagnose sys session list"
      ],
      "caution": "DISRUPTIVE: drops live connections. With no filter set, clears the whole session table (all users, including your own SSH session). In multi-VDOM, run outside the VDOM context as the IPsec article notes.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortigate-session-table-information-98621",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet",
        "https://community.fortinet.com/fortigate-3/troubleshooting-ipsec-site-to-site-tunnel-connectivity-97517"
      ],
      "version_notes": []
    },
    {
      "command": "diagnose sys session stat",
      "category": "session",
      "purpose": "Shows session table statistics.",
      "when_to_use": "Session count or setup rate abnormal; resource checks.",
      "key_parameters": [
        "diagnose sys session exp-stat: expectation sessions"
      ],
      "sample_output": "not found",
      "how_to_read_it": "Not found in the sources: no sample output to annotate.",
      "common_faults": [],
      "related_commands": [
        "get system performance status"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet",
        "https://community.fortinet.com/fortigate-3/initial-troubleshooting-of-high-memory-utilization-issues-conserve-mode-96838"
      ],
      "version_notes": []
    },
    {
      "command": "diagnose sniffer packet <interface> '<filter>' <verbose> <count> <tsformat>",
      "category": "packet-path",
      "purpose": "Built-in packet capture printed to the console.",
      "when_to_use": "Prove whether packets arrive at, and leave, the FortiGate and on which interface.",
      "key_parameters": [
        "<interface>: name or any",
        "'<filter>': tcpdump-style, in single quotes, or none",
        "<verbose>: 1 headers, 2 +IP data, 3 +Ethernet data, 4 headers + interface name, 5/6 data + interface",
        "<count>: 0 = until Ctrl+C",
        "<tsformat>: a = UTC, l = local, else relative"
      ],
      "sample_output": [
        "interfaces=[port1]",
        "filters=[none]",
        "0.545306 172.20.120.17.52989 -> 172.20.120.141.443: psh 3177924955 ack 1854307757",
        "0.545963 172.20.120.141.443 -> 172.20.120.17.52989: psh 1854307757 ack 3177925808"
      ],
      "how_to_read_it": "Each line: time, src.port -> dst.port, flags. With verbose 4 you also see interface and in/out, e.g. 'dmz in 172.16.1.1 -> 192.168.11.1: icmp: echo request' followed by 'wan1 out ...'.",
      "common_faults": [
        "Packet seen 'in' but never 'out': FortiGate dropped it (run debug flow)",
        "Nothing captured: traffic not reaching FortiGate, or offloaded to NP (disable offload or test with ICMP)",
        "Only requests, no replies on egress: problem beyond the FortiGate"
      ],
      "related_commands": [
        "diagnose debug flow"
      ],
      "caution": "Stop with Ctrl+C. Output can be large; log the SSH session. NP6/NP7 offloaded traffic is not visible.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/680228/performing-a-sniffer-trace-or-packet-capture",
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-basic-fortigate-connectivity-diagnostics-94884",
        "https://community.fortinet.com/fortigate-3/technical-tip-details-about-fortios-rpf-reverse-path-forwarding-also-called-anti-spoofing-92809"
      ],
      "version_notes": []
    },
    {
      "command": "diagnose debug flow filter <option> <value>",
      "category": "packet-path",
      "purpose": "Sets which packets the flow trace follows.",
      "when_to_use": "Before starting a debug flow, to limit output to the problem traffic.",
      "key_parameters": [
        "addr / saddr / daddr",
        "port / sport / dport",
        "proto (1 ICMP, 6 TCP, 17 UDP)",
        "negate",
        "vd (-1 all)",
        "clear",
        "filter6 for IPv6",
        "addr x y and|or: two hosts"
      ],
      "sample_output": [
        "vf: any",
        "proto: 1-1",
        "host addr: 10.0.0.1-10.0.0.254",
        "Host saddr: any",
        "Host daddr: any"
      ],
      "how_to_read_it": "Running 'diagnose debug flow filter' with no argument prints the active filter.",
      "common_faults": [],
      "related_commands": [
        "diagnose debug flow trace start",
        "diagnose debug flow filter clear"
      ],
      "caution": "Clear old filters first (diagnose debug flow filter clear).",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/54688/debugging-the-packet-flow",
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-basic-fortigate-connectivity-diagnostics-94884",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": []
    },
    {
      "command": "diagnose debug flow trace start <N>",
      "category": "packet-path",
      "purpose": "Traces the next N matching packets through the FortiGate's decision path.",
      "when_to_use": "Packets arrive (sniffer) but are dropped, NATed wrongly or routed wrongly.",
      "key_parameters": [
        "<N>: number of packets",
        "diagnose debug flow show function-name enable",
        "diagnose debug flow show iprope enable",
        "trace start6 for IPv6",
        "trace stop"
      ],
      "sample_output": [
        "id=20085 trace_id=209 func=resolve_ip_tuple_fast line=2700 msg=\"vd-root received a packet(proto=6, ...",
        "id=20085 trace_id=209 func=resolve_ip_tuple line=2799 msg=\"allocate a new session-00000e90\"",
        "id=20085 trace_id=209 func=vf_ip4_route_input line=1543 msg=\"find a route: gw-192.168.11.254 via port6\"",
        "id=20085 trace_id=209 func=get_new_addr line=1219 msg=\"find SNAT: IP-192.168.11.59, port-31925\"",
        "id=20085 trace_id=209 func=fw_forward_handler line=317 msg=\"Allowed by Policy-3: SNAT\"",
        "id=20085 trace_id=209 func=__ip_session_run_tuple line=1502 msg=\"SNAT 192.168.3.221->192.168.11.59:31925\""
      ],
      "how_to_read_it": "See workflow_debug_flow for the meaning of each msg=.",
      "common_faults": [
        "Denied by forward policy check: no matching policy (implicit deny) or deny policy",
        "reverse path check fail, drop: RPF/anti-spoofing, no route back to source",
        "iprope_in_check() check failed, drop: traffic to FortiGate itself refused (allowaccess, trusted hosts, local-in)",
        "No matching IPsec selector, drop: phase 2 selector mismatch or NAT on VPN policy"
      ],
      "related_commands": [
        "diagnose debug enable",
        "diagnose sniffer packet"
      ],
      "caution": "CPU intensive. If FortiAnalyzer/FortiCloud logging is attached, output is also sent as event logs. Not visible for NP6/NP7 offloaded sessions. Stop with 'diagnose debug flow trace stop' and 'diagnose debug disable'.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/54688/debugging-the-packet-flow",
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-basic-fortigate-connectivity-diagnostics-94884",
        "https://community.fortinet.com/fortigate-3/common-drop-reasons-when-using-diagnose-debug-flow-commands-for-troubleshooting-and-possible-solutions-92826"
      ],
      "version_notes": []
    },
    {
      "command": "diagnose vpn ike gateway list [name <phase1>]",
      "category": "ipsec",
      "purpose": "Shows phase 1 (IKE SA) state per gateway.",
      "when_to_use": "Tunnel down; decide whether the problem is phase 1 or phase 2.",
      "key_parameters": [
        "name <phase1>: one tunnel",
        "run in the tunnel's VDOM"
      ],
      "sample_output": [
        "vd: root/0",
        "name: to_HQ",
        "version: 1",
        "interface: port13 42",
        "addr: 173.1.1.1:500 -> 11.101.1.1:500",
        "IKE SA: created 1/1  established 1/1  time 0/0/0 ms",
        "IPsec SA: created 1/1  established 1/1  time 0/0/0 ms",
        "    direction: initiator",
        "    status: established 1013-1013s ago = 0ms",
        "    proposal: aes128-sha256",
        "    lifetime/rekey: 86400/85086",
        "    DPD sent/recv: 00000000/00000010"
      ],
      "how_to_read_it": "status: established = phase 1 up (connecting = down). 'IPsec SA: created 0/0' with phase 1 up = phase 2 not negotiated. DPD counters show peer liveness.",
      "common_faults": [
        "Phase 1 stays 'connecting': no IKE reply (UDP 500/4500 blocked, wrong remote gateway) or proposal mismatch",
        "IPsec SA created 0/0: phase 2 problem"
      ],
      "related_commands": [
        "diagnose vpn tunnel list",
        "diagnose vpn ike log filter",
        "diagnose debug application ike -1"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/44240/ipsec-related-diagnose-commands",
        "https://community.fortinet.com/fortigate-3/troubleshooting-ipsec-site-to-site-tunnel-connectivity-97517",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": []
    },
    {
      "command": "diagnose vpn tunnel list [name <tunnel>]",
      "category": "ipsec",
      "purpose": "Shows phase 2 SAs with selectors, counters, DPD, NAT-T and NPU offload flags.",
      "when_to_use": "Phase 1 is up but traffic does not pass, or tunnel flaps.",
      "key_parameters": [
        "name <tunnel>"
      ],
      "sample_output": [
        "name=to_HQ ver=1 serial=7 173.1.1.1:0->11.101.1.1:0 tun_id=11.101.1.1",
        "stat: rxp=1 txp=4 rxb=152 txb=336",
        "dpd: mode=on-demand on=1 idle=20000ms retry=3 count=0 seqno=5",
        "proxyid=to_HQ proto=0 sa=1 ref=2 serial=1",
        "    src: 0:0.0.0.0/0.0.0.0:0",
        "    dst: 0:0.0.0.0/0.0.0.0:0",
        "    SA:  ref=6 options=10226 type=00 soft=0 mtu=1438 expire=41773/0B replaywin=2048",
        "    dec:pkts/bytes=1/84, enc:pkts/bytes=4/608",
        "    npu_flag=03 npu_rgwy=11.101.1.1 npu_lgwy=173.1.1.1 npu_selid=5 dec_npuid=2 enc_npuid=2"
      ],
      "how_to_read_it": "sa=1 phase 2 up, sa=0 down. src:/dst: = quick-mode selectors. enc counters rising with dec flat = no return traffic from peer; dec rising with enc flat = return traffic not sent. npu_flag 00 software, 01/02 one direction, 03 full offload, 20 cipher not offloadable, 40 NPU seq exhausted, 80 dirty SA.",
      "common_faults": [
        "sa=0: phase 2 not negotiated (selector/PFS/proposal mismatch)",
        "Selectors do not cover the host's subnet: 'No matching IPsec selector, drop'",
        "enc increasing, dec 0: peer or path (ESP blocked) problem"
      ],
      "related_commands": [
        "diagnose vpn ike gateway list",
        "diagnose vpn tunnel flush <phase1>"
      ],
      "caution": "Read-only. 'diagnose vpn tunnel flush' and 'diagnose vpn ike gateway clear/flush' tear the tunnel down.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/44240/ipsec-related-diagnose-commands",
        "https://community.fortinet.com/fortigate-3/troubleshooting-ipsec-site-to-site-tunnel-connectivity-97517",
        "https://community.fortinet.com/fortigate-3/common-drop-reasons-when-using-diagnose-debug-flow-commands-for-troubleshooting-and-possible-solutions-92826"
      ],
      "version_notes": []
    },
    {
      "command": "get vpn ipsec tunnel summary  |  get vpn ipsec tunnel details",
      "category": "ipsec",
      "purpose": "Summary/detail of all IPsec tunnels.",
      "when_to_use": "Quick check of which tunnels are up.",
      "key_parameters": [],
      "sample_output": "not found",
      "how_to_read_it": "Not found in the sources: no sample output.",
      "common_faults": [],
      "related_commands": [
        "diagnose vpn tunnel list"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet",
        "https://community.fortinet.com/fortigate-3/troubleshooting-ipsec-site-to-site-tunnel-connectivity-97517"
      ],
      "version_notes": []
    },
    {
      "command": "diagnose vpn ike status",
      "category": "ipsec",
      "purpose": "IKE daemon summary of connections and SA creation/establishment counts.",
      "when_to_use": "Overall view of IKE health on a busy hub.",
      "key_parameters": [],
      "sample_output": [
        "connection: 2/50",
        "IKE SA: created 2/51  established 2/9  times 0/13/40 ms",
        "IPsec SA: created 1/13  established 1/7  times 0/8/30 ms"
      ],
      "how_to_read_it": "Large gap between created and established counts indicates repeated failed negotiations.",
      "common_faults": [
        "Created count climbing while established stays flat: negotiations failing"
      ],
      "related_commands": [
        "diagnose vpn ike errors",
        "diagnose vpn ike stats"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/44240/ipsec-related-diagnose-commands",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": []
    },
    {
      "command": "diagnose vpn ipsec status",
      "category": "ipsec",
      "purpose": "Encrypt/decrypt counters per crypto engine (NP, CP, software).",
      "when_to_use": "Confirm whether IPsec is hardware-offloaded and counters move.",
      "key_parameters": [],
      "sample_output": [
        "NP6_1:",
        "      Encryption (encrypted/decrypted)",
        "          aes              : 337152           46069",
        "      Integrity (generated/validated)",
        "          sha1             : 337152           46069"
      ],
      "how_to_read_it": "Counters on NPx/CPx engines = hardware offload; counters only under SOFTWARE = CPU processing.",
      "common_faults": [],
      "related_commands": [
        "diagnose vpn tunnel list"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/44240/ipsec-related-diagnose-commands",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": []
    },
    {
      "command": "diagnose vpn ike log filter rem-addr4 <peer_ip>  +  diagnose debug application ike -1",
      "category": "ipsec",
      "purpose": "Real-time IKE negotiation debug for one peer.",
      "when_to_use": "Phase 1 or phase 2 will not come up.",
      "key_parameters": [
        "rem-addr4 / loc-addr4 / mrem-addr4 (and IPv6 variants)",
        "name <tunnel> (7.4.x)",
        "diagnose vpn ike log filter list: show active IKE log filter",
        "diagnose vpn ike log filter clear: clear IKE log filter",
        "run 'diagnose debug console timestamp enable' and 'diagnose debug enable' after it"
      ],
      "sample_output": [
        "ike 0:testvpn:testvpn: IPsec SA connect 5 x.x.x.y->x.x.x.x:0",
        "ike 0:testvpn: ignoring request to establish IPsec SA, no policy configured"
      ],
      "how_to_read_it": "Debug is best read on the responder. 'no SA proposal chosen' = phase 1 mismatch (IKE version, mode, encryption/auth). 'no proposal chosen' = proposal mismatch, often phase 2 (also network-id, PFS, IKE version). 'no policy configured' = no firewall policy uses the tunnel interface. 'tunnel is administratively down' = interface disabled.",
      "common_faults": [
        "no SA proposal chosen: phase 1 mismatch or remote gateway points to wrong ISP",
        "no proposal chosen: phase 2/proposal, PFS, network-id or IKE version mismatch",
        "ignoring request ... no policy configured: add a policy for the tunnel"
      ],
      "related_commands": [
        "diagnose vpn ike gateway list",
        "diagnose sniffer packet any 'host <peer> and port (500 or 4500)' 6 0 l"
      ],
      "caution": "Leaves IKE debug running until 'diagnose debug reset'.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/troubleshooting-ipsec-site-to-site-tunnel-connectivity-97517",
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-understanding-message-no-proposal-chosen-and-no-sa-proposal-chosen-in-ike-debug-log-127896",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": [
        "7.4.1+: 'diagnose vpn ike log-filter dst-addr4' replaced by 'diagnose vpn ike log filter rem-addr4'. 7.0/7.2 use log-filter dst-addr4.",
        "8.0.1+: enhanced tunnel-down logging (outside the 7.x scope)."
      ]
    },
    {
      "command": "diagnose vpn ssl debug-filter src-addr4 <client_public_ip>  +  diagnose debug application sslvpn -1",
      "category": "ssl-vpn-auth",
      "purpose": "Real-time SSL VPN daemon debug for one client.",
      "when_to_use": "Client cannot connect, fails at a percentage, or disconnects.",
      "key_parameters": [
        "debug-filter: src-addr4, src-addr6, vd, negate, list, clear"
      ],
      "sample_output": [
        "[282:root]SSL state:before/accept initialization (172.20.120.12)",
        "[282:root]SSL state:SSLv3 read client hello A (172.20.120.12)",
        "[282:root]SSL state:SSL negotiation finished successfully (172.20.120.12)",
        "[282:root]SSL established: DHE-RSA-AES256-SHA SSLv3 Kx=DH Au=RSA Enc=AES(256) Mac=SHA1"
      ],
      "how_to_read_it": "[PID:VDOM] prefix identifies the worker. A complete handshake ends in 'SSL established'. Stops at 48% usually = authentication/2FA; 98% often = timeouts.",
      "common_faults": [
        "No debug lines at all: packets not reaching FortiGate (verify with sniffer on the SSL VPN port)",
        "Error -7200 'Credential or SSL VPN configuration is wrong': check credentials/auth"
      ],
      "related_commands": [
        "get vpn ssl monitor",
        "diagnose vpn ssl list",
        "diagnose debug application fnbamd -1"
      ],
      "caution": "Leaves debug running until reset.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-ssl-vpn-troubleshooting-92346",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": [
        "7.4: SSL VPN GUI menu hidden by default unless configured before upgrading to 7.4.1+.",
        "7.2.12 / 7.4.8: SSL VPN removed on 50G/70G/90G entry models.",
        "7.6.0: not supported on physical models with 2 GB RAM or less.",
        "7.6.3+: SSL VPN tunnel mode removed on all models; web mode renamed 'Agentless VPN'.",
        "7.2.6+ / 7.4.1+: 'diagnose vpn ssl' has more sub-options (7.4.1 adds dist-usr, peer-name, usr-chg)."
      ]
    },
    {
      "command": "get vpn ssl monitor",
      "category": "ssl-vpn-auth",
      "purpose": "Lists logged-in SSL VPN users with group, source and timers.",
      "when_to_use": "User connects but traffic hits implicit deny; check group membership.",
      "key_parameters": [
        "diagnose vpn ssl list, execute vpn sslvpn list: equivalents"
      ],
      "sample_output": [
        "SSL-VPN Login Users:",
        "|Index|User|Group|Auth Type|Idle-Timeout|Auth-Timeout|From|HTTP in/out|HTTPS in/out|Two-factor Auth|",
        "|0|nathan_1|Local_Group|1(1)|243|28743|172.xxx.xxx.xxx|0/0|0/0|0|"
      ],
      "how_to_read_it": "Group shown must match the group on the SSL VPN firewall policy (srcintf ssl.root).",
      "common_faults": [
        "Group not on any ssl.root policy: implicit deny"
      ],
      "related_commands": [
        "show firewall policy | grep ssl.root -f"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-ssl-vpn-troubleshooting-92346",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": []
    },
    {
      "command": "diagnose debug application fnbamd -1  +  diagnose test authserver ldap <server> <user> <password>",
      "category": "ssl-vpn-auth",
      "purpose": "Debugs remote authentication (LDAP/RADIUS) and runs a test login.",
      "when_to_use": "Remote users fail to log in (SSL VPN, admin, firewall auth).",
      "key_parameters": [
        "diagnose test authserver radius <server> <auth_type> <user> <password>",
        "diagnose debug application authd -1 for local/FSSO"
      ],
      "sample_output": [
        "[2274] handle_req-Rcvd auth req 237259201 for user1 in AD_LDAP opt=0000001b prot=0",
        "[1662] fnbamd_ldap_init-search filter is: sAMAccountName=user1",
        "[969] __ldap_connect-tcps_connect(192.168.1.10) is established.",
        "[843] __ldap_rxtx-state 3(Admin Binding)",
        "[864] fnbamd_ldap_parse_response-ret=0",
        "[1180] __fnbamd_ldap_dn_entry-Get DN 'CN=user1,CN=Users,DC=TEST,DC=LOCAL'",
        "[843] __ldap_rxtx-state 5(User Binding)",
        "[530] __retrieve_group_values- attr='memberOf', found 3 values"
      ],
      "how_to_read_it": "Follow the states: admin bind, DN search, user bind, attribute (memberOf) query. ret=0 at each step = success.",
      "common_faults": [
        "Error 49 ... data 52e / ret=49: invalid credentials (admin bind or user bind)",
        "Connection to server never established: network/port 389/636 issue (sniff 'port 389 or port 636')",
        "Common Name Identifier 'cn' but user logs in with logon name: invalid credentials"
      ],
      "related_commands": [
        "diagnose sniffer packet any 'port 389 or port 636' 6 0 l",
        "diagnose debug application samld -1"
      ],
      "caution": "SECURITY: the test command shows the password in clear text; do not paste it into tickets or logs. Stop with 'diagnose debug application fnbamd 0' and 'diagnose debug reset'.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortigate-ldap-troubleshooting-and-debug-logs-created-by-fnbamd-98018",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet",
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-ssl-vpn-troubleshooting-92346"
      ],
      "version_notes": []
    },
    {
      "command": "get system ha status",
      "category": "ha",
      "purpose": "Shows cluster health, mode, primary election reasons, config sync status and per-member stats.",
      "when_to_use": "Failover happened, cluster shows out of sync, or a member is missing.",
      "key_parameters": [
        "run in config global with VDOMs",
        "diagnose system ha status: equivalent per cheat sheet"
      ],
      "sample_output": [
        "HA Health Status: OK",
        "Mode: HA A-P",
        "Group: 9",
        "<date:02> FGVMXXXXXXXXXX44 is selected as the Primary because it has the largest value of uptime.",
        "ses_pickup: enable, ses_pickup_delay=disable",
        "override: disable",
        "Configuration Status:",
        "FGVMXXXXXXXXXX44(updated 3 seconds ago): in-sync",
        "FGVMXXXXXXXXXX46(updated 4 seconds ago): in-sync",
        "HBDEV stats:",
        "port8: physical/10000full, up, rx-bytes/packets/dropped/errors=2233369747/7606667/0/0, tx=3377368072/8036284/0/0"
      ],
      "how_to_read_it": "Health Status OK; every member 'in-sync'; the 'selected as the Primary because...' lines give failover history and reason; HBDEV must be up with no errors/drops.",
      "common_faults": [
        "Configuration Status: out-of-sync: compare checksums",
        "HBDEV down or errors increasing: heartbeat problem, split-brain risk",
        "Only one member listed: peer lost"
      ],
      "related_commands": [
        "diagnose sys ha checksum cluster",
        "diagnose sys ha history read",
        "execute ha manage <index> <user>"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-how-to-troubleshoot-ha-synchronization-issue-using-gui-and-cli-on-fortigate-fortiproxy-95628",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": []
    },
    {
      "command": "diagnose sys ha checksum cluster",
      "category": "ha",
      "purpose": "Shows configuration checksums of all cluster members per VDOM and global.",
      "when_to_use": "Cluster reports out of sync.",
      "key_parameters": [
        "diagnose sys ha checksum show <vdom|global>: per-object checksums",
        "diagnose sys ha checksum recalculate",
        "diagnose sys ha checksum test"
      ],
      "sample_output": [
        "================== FG100D3G13xxxxxx =================",
        " is_manage_master()=0, is_root_master()=0",
        "checksum",
        "global: 89 f2 f0 0b e8 eb 0d ee f8 55 8b 47 27 7a 27 1e",
        "root: cf 85 55 fe a7 e5 7c 6f a6 88 e5 a9 ea 26 e6 92",
        "================== FG100D3G12xxxxxx ==================",
        "is_manage_master()=1, is_root_master()=1",
        "checksum",
        "global: 89 f2 f0 0b e8 eb 0d ee f8 55 8b 47 27 7a 27 1e",
        "root: d8 f5 57 46 f0 b8 45 1e 00 be 45 92 a2 07 14 90"
      ],
      "how_to_read_it": "global/root/<vdom>/all checksums must be identical on every member. is_manage_master()=1 marks the primary. The 'all' line differs whenever any one section differs.",
      "common_faults": [
        "One VDOM checksum differs: drill down with 'checksum show <vdom>' on both units and compare object lines"
      ],
      "related_commands": [
        "diagnose sys ha checksum show <vdom>",
        "execute ha synchronize start"
      ],
      "caution": "'execute ha synchronize start' and 'checksum recalculate' trigger sync; run on the secondary as documented.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/troubleshooting-a-checksum-mismatch-in-a-fortigate-ha-cluster-95328",
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-how-to-troubleshoot-ha-synchronization-issue-using-gui-and-cli-on-fortigate-fortiproxy-95628",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": []
    },
    {
      "command": "diagnose debug application <daemon> -1  (e.g. urlfilter, dnsproxy, miglogd, update)",
      "category": "utm-logging",
      "purpose": "Real-time debug of a specific daemon.",
      "when_to_use": "A security feature or logging misbehaves and you need daemon-level detail.",
      "key_parameters": [
        "-1: all debug levels",
        "0: off",
        "examples: urlfilter, dnsproxy, miglogd, update, ike, sslvpn, fnbamd, hatalk, hasync"
      ],
      "sample_output": "not found",
      "how_to_read_it": "Output format depends on the daemon.",
      "common_faults": [],
      "related_commands": [
        "diagnose debug enable",
        "diagnose debug reset"
      ],
      "caution": "CPU intensive; stays active until 'diagnose debug reset'.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": []
    },
    {
      "command": "execute log filter <filter>  /  execute log display",
      "category": "utm-logging",
      "purpose": "Filter and print logs stored on the FortiGate.",
      "when_to_use": "Review traffic/event logs from the CLI.",
      "key_parameters": [
        "execute log filter: show current filter",
        "execute log delete: delete filtered logs",
        "diagnose log test: generate test logs",
        "execute log fortianalyzer test-connectivity"
      ],
      "sample_output": "not found",
      "how_to_read_it": "Not found in the sources: no sample output.",
      "common_faults": [],
      "related_commands": [
        "diagnose debug application miglogd -1"
      ],
      "caution": "'execute log delete' permanently deletes logs.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": []
    },
    {
      "command": "diagnose ips filter set \"host <ip> and port <port>\"  +  diagnose ips debug enable all",
      "category": "utm-logging",
      "purpose": "IPS engine debug for selected traffic (IPS and application control).",
      "when_to_use": "IPS/app control blocks or misses traffic.",
      "key_parameters": [
        "diagnose test application ipsmonitor 1: engine info",
        "ipsmonitor 99: restart engines"
      ],
      "sample_output": "not found",
      "how_to_read_it": "Not found in the sources.",
      "common_faults": [],
      "related_commands": [
        "diagnose debug enable"
      ],
      "caution": "Cheat sheet warns real-time IPS debugs are CPU intensive; 'ipsmonitor 99' restarts all IPS engines (disruptive).",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": []
    },
    {
      "command": "execute ping <ip|fqdn>  (options: execute ping-options ...)",
      "category": "connectivity",
      "purpose": "ICMP test sourced from the FortiGate.",
      "when_to_use": "Check reachability or name resolution from the FortiGate itself.",
      "key_parameters": [
        "execute ping-options source <ip>",
        "execute ping-options df-bit yes",
        "execute ping-options data-size <bytes>"
      ],
      "sample_output": [
        "PING 8.8.8.8 (8.8.8.8): 56 data bytes",
        "64 bytes from 8.8.8.8: icmp_seq=0 ttl=50 time=17.3 ms",
        "--- 8.8.8.8 ping statistics ---",
        "5 packets transmitted, 5 packets received, 0% packet loss",
        "round-trip min/avg/max = 17.3/17.3/17.4 ms"
      ],
      "how_to_read_it": "Packet loss % and RTT. Ping by IP succeeding but by FQDN failing = DNS problem. df-bit yes + data-size finds MTU limits.",
      "common_faults": [
        "100% loss to a public IP: routing/upstream (some ISPs block ICMP)",
        "Name does not resolve: DNS issue"
      ],
      "related_commands": [
        "execute traceroute <ip>",
        "diagnose test application dnsproxy 3"
      ],
      "caution": "None.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortiguard-web-filtering-problems-98600",
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-ssl-vpn-troubleshooting-92346",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": []
    },
    {
      "command": "execute traceroute <ip>",
      "category": "connectivity",
      "purpose": "Traceroute from the FortiGate.",
      "when_to_use": "Find where a path breaks upstream.",
      "key_parameters": [
        "execute traceroute-options ..."
      ],
      "sample_output": "not found",
      "how_to_read_it": "Not found in the sources: no sample output.",
      "common_faults": [],
      "related_commands": [
        "execute ping"
      ],
      "caution": "None.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": []
    },
    {
      "command": "diagnose debug rating",
      "category": "connectivity",
      "purpose": "Shows FortiGuard web filter rating service status and server list.",
      "when_to_use": "Web filter blocks everything, blocks nothing, or shows rating errors.",
      "key_parameters": [],
      "sample_output": [
        "Service      : Web-filter",
        "Status        : Enable",
        "License      : Contract",
        "-=- Server List (Thu Oct 10 10:53:55 2019) -=-",
        "IP                     Weight    RTT   Flags  TZ    Packets  Curr Lost Total Lost",
        "62.209.40.73             0       28            1          1         0          0",
        "209.222.147.43          10        0     DT     0          4         2          2"
      ],
      "how_to_read_it": "Status Enable and License Contract expected. Flags: D found via DNS, I last INIT server, F failed, T being timed, S rating allowed. Rising Curr/Total Lost = packets to that server lost.",
      "common_faults": [
        "Status: Disable: no policy has web filter, or webfilter-force-off enabled",
        "Servers flagged F with lost packets: FortiGuard unreachable",
        "Expired licence: rating error on every site"
      ],
      "related_commands": [
        "diagnose webfilter fortiguard statistics",
        "execute ping <fqdn>"
      ],
      "caution": "None; read-only.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortiguard-web-filtering-problems-98600",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": [
        "Sample shown is the 6.0/6.2 format; the source notes 7.2+ output differs when fortiguard-anycast is enabled (7.2+ sample is an image, not found as text).",
        "7.6.6+: GUI licence path moved to System > FortiGuard Security Services."
      ]
    },
    {
      "command": "diagnose test application dnsproxy <n>",
      "category": "connectivity",
      "purpose": "DNS proxy diagnostics: stats, settings, caches, FQDN objects.",
      "when_to_use": "FortiGate or clients cannot resolve names; FQDN address objects not resolving.",
      "key_parameters": [
        "1 clear DNS cache",
        "2 show stats",
        "3 dump DNS setting",
        "6 dump FQDN",
        "7 dump DNS cache",
        "99 restart dnsproxy worker",
        "diagnose debug application dnsproxy -1: live debug"
      ],
      "sample_output": [
        "diagnose test application dnsproxy ?",
        "1. Clear DNS cache",
        "2. Show stats",
        "3. Dump DNS setting",
        "4. Reload FQDN",
        "5. Requery FQDN",
        "6. Dump FQDN",
        "7. Dump DNS cache",
        "99. Restart dnsproxy worker"
      ],
      "how_to_read_it": "Use 3 to confirm configured servers, 6 to see what an FQDN object resolved to, 7 to inspect cache.",
      "common_faults": [
        "FQDN object resolves to fewer IPs than the site uses: traffic to sub-resources misses the policy"
      ],
      "related_commands": [
        "execute ping <fqdn>"
      ],
      "caution": "1 (clear cache) and 99 (restart worker) affect live resolution.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/technical-tip-fortigate-troubleshooting-dns-commands-94936",
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ],
      "version_notes": [
        "7.0/7.2/7.4 add 18 (debug obj mem). 7.6 renames 13/14 to 'Shared Memory Hostname cache' and adds 19 'Show nameserver cache'."
      ]
    }
  ],
  "scenarios": [
    {
      "id": "no-route",
      "title": "No route to destination",
      "symptom": "Hosts cannot reach a remote network; sniffer shows packets arriving but not leaving.",
      "command_sequence": [
        "get router info routing-table details <dst-ip>",
        "get router info routing-table all",
        "get router info routing-table database",
        "diagnose debug flow filter addr <dst-ip>",
        "diagnose debug flow trace start 10",
        "diagnose debug enable"
      ],
      "revealing_output": [
        "Route lookup returns only the default route or nothing for the destination",
        "Route listed in 'database' without '*>' (inactive)"
      ],
      "note": "Exact debug-flow wording for a missing route: not found in sources consulted.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/139692/routing-concepts",
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-basic-fortigate-connectivity-diagnostics-94884"
      ]
    },
    {
      "id": "implicit-deny",
      "title": "No matching policy (implicit deny)",
      "symptom": "Traffic between two interfaces is dropped; logs show policy 0.",
      "command_sequence": [
        "diagnose debug flow filter addr <src-ip>",
        "diagnose debug flow show iprope enable",
        "diagnose debug flow trace start 10",
        "diagnose debug enable",
        "show firewall policy"
      ],
      "revealing_output": [
        "msg=\"allocate a new session-0000007d\"",
        "msg=\"Denied by forward policy check\""
      ],
      "cause": "No policy matches (implicit deny), traffic matches a deny policy, or a disclaimer is pending.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/common-drop-reasons-when-using-diagnose-debug-flow-commands-for-troubleshooting-and-possible-solutions-92826"
      ]
    },
    {
      "id": "rpf",
      "title": "Reverse path check fail (anti-spoofing / asymmetric routing)",
      "symptom": "Packets from a subnet arrive on an interface but are silently dropped.",
      "command_sequence": [
        "diagnose sniffer packet any 'host <dst> and icmp' 4 0 l",
        "get router info routing-table all",
        "diagnose debug flow filter addr <src>",
        "diagnose debug flow trace start 10",
        "diagnose debug enable"
      ],
      "revealing_output": [
        "3.415367 dmz in 172.16.1.1 -> 192.168.11.1: icmp: echo request  (no matching 'out' line)",
        "id=20085 trace_id=5 msg=\"reverse path check fail, drop\""
      ],
      "cause": "No route back to the source via the ingress interface. Fix the route; 'set asymroute enable' only as a test.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/technical-tip-details-about-fortios-rpf-reverse-path-forwarding-also-called-anti-spoofing-92809",
        "https://community.fortinet.com/fortigate-3/common-drop-reasons-when-using-diagnose-debug-flow-commands-for-troubleshooting-and-possible-solutions-92826"
      ]
    },
    {
      "id": "admin-access-denied",
      "title": "Management access to the FortiGate refused",
      "symptom": "Ping/SSH/HTTPS to a FortiGate interface fails.",
      "command_sequence": [
        "diagnose debug flow filter daddr <fgt-ip>",
        "diagnose debug flow show iprope enable",
        "diagnose debug flow trace start 100",
        "diagnose debug enable",
        "show system interface <port>",
        "show system admin <user>",
        "show full firewall local-in-policy"
      ],
      "revealing_output": [
        "msg=\"iprope_in_check() check failed, drop\""
      ],
      "cause": "Protocol not in allowaccess, trusted hosts do not match, local-in policy, wrong admin port, or a policy-route/VIP using the FortiGate's own IP.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/common-drop-reasons-when-using-diagnose-debug-flow-commands-for-troubleshooting-and-possible-solutions-92826"
      ]
    },
    {
      "id": "wrong-nat",
      "title": "Wrong or missing NAT",
      "symptom": "Server sees the wrong source IP, or replies never come back.",
      "command_sequence": [
        "diagnose sys session filter src <client-ip>",
        "diagnose sys session list",
        "diagnose debug flow filter addr <client-ip>",
        "diagnose debug flow trace start 10",
        "diagnose debug enable"
      ],
      "revealing_output": [
        "hook=post dir=org act=snat 120.5.195.158:48186->10.25.165.2:5364(10.3.33.11:48186)",
        "msg=\"find SNAT: IP-192.168.11.59, port-31925\"",
        "msg=\"Allowed by Policy-3: SNAT\""
      ],
      "cause": "Address in brackets on the act=snat line, or the 'find SNAT' IP, is not the expected one: check NAT/IP pool on the matched policy.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortigate-session-table-information-98621",
        "https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/54688/debugging-the-packet-flow"
      ]
    },
    {
      "id": "ipsec-phase1-mismatch",
      "title": "IPsec phase 1 will not establish",
      "symptom": "Tunnel down; phase 1 stays connecting.",
      "command_sequence": [
        "diagnose vpn ike gateway list name <tunnel>",
        "diagnose sniffer packet any 'host <peer> and port (500 or 4500)' 6 0 l",
        "diagnose vpn ike log filter rem-addr4 <peer>",
        "diagnose debug application ike -1",
        "diagnose debug console timestamp enable",
        "diagnose debug enable"
      ],
      "revealing_output": [
        "No UDP 500/4500 from peer in sniffer: upstream block or wrong remote gateway",
        "'no SA proposal chosen' in IKE debug: phase 1 mismatch (IKE version, main/aggressive, encryption/auth)"
      ],
      "source_url": [
        "https://community.fortinet.com/fortigate-3/troubleshooting-ipsec-site-to-site-tunnel-connectivity-97517",
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-understanding-message-no-proposal-chosen-and-no-sa-proposal-chosen-in-ike-debug-log-127896"
      ]
    },
    {
      "id": "ipsec-phase2-mismatch",
      "title": "Phase 1 up, phase 2 down or traffic not passing",
      "symptom": "Phase 1 established, sa=0 or traffic dropped.",
      "command_sequence": [
        "diagnose vpn tunnel list name <tunnel>",
        "diagnose vpn ike log filter rem-addr4 <peer>",
        "diagnose debug application ike -1",
        "diagnose debug enable",
        "diagnose debug flow filter addr <dst>",
        "diagnose debug flow trace start 100"
      ],
      "revealing_output": [
        "proxyid=... sa=0",
        "'no proposal chosen' in IKE debug (proposal/PFS/network-id/IKE version)",
        "'ignoring request to establish IPsec SA, no policy configured'",
        "debug flow: 'No matching IPsec selector, drop' (selectors or NAT on VPN policy)"
      ],
      "source_url": [
        "https://community.fortinet.com/fortigate-3/troubleshooting-ipsec-site-to-site-tunnel-connectivity-97517",
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-understanding-message-no-proposal-chosen-and-no-sa-proposal-chosen-in-ike-debug-log-127896",
        "https://community.fortinet.com/fortigate-3/common-drop-reasons-when-using-diagnose-debug-flow-commands-for-troubleshooting-and-possible-solutions-92826"
      ]
    },
    {
      "id": "ha-out-of-sync",
      "title": "HA cluster out of sync",
      "symptom": "GUI/CLI shows a member not synchronized.",
      "command_sequence": [
        "get system status  (on both: firmware must match)",
        "get system ha status",
        "diagnose sys ha checksum cluster",
        "diagnose sys ha checksum show <vdom>  (on both)",
        "execute ha synchronize start  (on secondary)",
        "diagnose sys ha checksum recalculate"
      ],
      "revealing_output": [
        "Configuration Status: <serial>: out-of-sync",
        "checksum line for one VDOM differs between members (e.g. root: cf 85 ... vs root: d8 f5 ...)",
        "object line differs in 'checksum show' (e.g. system.admin)"
      ],
      "source_url": [
        "https://community.fortinet.com/fortigate-3/troubleshooting-a-checksum-mismatch-in-a-fortigate-ha-cluster-95328",
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-how-to-troubleshoot-ha-synchronization-issue-using-gui-and-cli-on-fortigate-fortiproxy-95628"
      ]
    },
    {
      "id": "ldap-auth-fail",
      "title": "LDAP authentication failing",
      "symptom": "Users cannot authenticate (SSL VPN, admin or firewall auth).",
      "command_sequence": [
        "diagnose debug reset",
        "diagnose debug application fnbamd -1",
        "diagnose debug enable",
        "diagnose test authserver ldap <server> <user> <password>"
      ],
      "revealing_output": [
        "fnbamd_ldap_parse_response-Error 49(80090308: LdapErr: DSID-0C09042A, comment: AcceptSecurityContext error, data 52e, v3839)",
        "fnbamd_ldap_parse_response-ret=49"
      ],
      "cause": "Invalid credentials at admin bind or user bind.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortigate-ldap-troubleshooting-and-debug-logs-created-by-fnbamd-98018"
      ]
    },
    {
      "id": "fortiguard-rating-errors",
      "title": "Web filter rating errors / FortiGuard unreachable",
      "symptom": "Every site shows a rating error, or filtering does nothing.",
      "command_sequence": [
        "diagnose debug rating",
        "execute ping 8.8.8.8",
        "execute ping google.com"
      ],
      "revealing_output": [
        "Status : Disable (no policy uses web filter, or webfilter-force-off)",
        "servers flagged F / increasing Total Lost",
        "ping by IP OK but FQDN fails: DNS issue"
      ],
      "source_url": [
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortiguard-web-filtering-problems-98600"
      ]
    }
  ],
  "workflow_debug_flow": {
    "title": "diagnose debug flow: end-to-end workflow (FortiOS 7.4)",
    "source_url": [
      "https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/54688/debugging-the-packet-flow",
      "https://community.fortinet.com/fortigate-3/troubleshooting-tip-basic-fortigate-connectivity-diagnostics-94884",
      "https://community.fortinet.com/fortigate-3/common-drop-reasons-when-using-diagnose-debug-flow-commands-for-troubleshooting-and-possible-solutions-92826",
      "https://community.fortinet.com/fortigate-3/technical-tip-details-about-fortios-rpf-reverse-path-forwarding-also-called-anti-spoofing-92809",
      "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
    ],
    "prerequisites": [
      "Select the right VDOM first: diagnose sys vd select <vdom-name> (multi-VDOM)",
      "Traffic offloaded to NP6/NP7 is not traced: test with ICMP, or disable offload (NP7: in the policy; NP6: diagnose npu np6 fastpath disable)",
      "Log the SSH session; output can be large"
    ],
    "steps": [
      {
        "step": 1,
        "command": "diagnose debug disable",
        "why": "Stop any console output already running."
      },
      {
        "step": 2,
        "command": "diagnose debug reset",
        "why": "Clear previous debug settings."
      },
      {
        "step": 3,
        "command": "diagnose debug flow filter clear",
        "why": "Remove old flow filters."
      },
      {
        "step": 4,
        "command": "diagnose debug flow filter addr <ip>  (optionally: proto 1|6|17, dport <n>)",
        "why": "Trace only the problem traffic."
      },
      {
        "step": 5,
        "command": "diagnose debug console timestamp enable",
        "why": "Timestamps to correlate with sniffer/logs."
      },
      {
        "step": 6,
        "command": "diagnose debug flow show function-name enable",
        "why": "Show func= in each line."
      },
      {
        "step": 7,
        "command": "diagnose debug flow show iprope enable",
        "why": "Show internal policy checks."
      },
      {
        "step": 8,
        "command": "diagnose debug flow trace start 100",
        "why": "Trace the next 100 matching packets."
      },
      {
        "step": 9,
        "command": "diagnose debug enable",
        "why": "Start printing to the console. Then generate the traffic."
      },
      {
        "step": 10,
        "command": "diagnose debug flow trace stop ; diagnose debug disable ; diagnose debug reset",
        "why": "Stop and clean up."
      }
    ],
    "annotated_output_allowed": [
      {
        "line": "id=20085 trace_id=209 func=resolve_ip_tuple_fast line=2700 msg=\"vd-root received a packet(proto=6, ...",
        "meaning": "Packet entered VDOM root; shows protocol, addresses/ports and ingress interface."
      },
      {
        "line": "msg=\"allocate a new session-00000e90\"",
        "meaning": "First packet of a new flow; session created."
      },
      {
        "line": "msg=\"find a route: gw-192.168.11.254 via port6\"",
        "meaning": "Route lookup result: next hop and egress interface."
      },
      {
        "line": "msg=\"find SNAT: IP-192.168.11.59, port-31925\"",
        "meaning": "Source NAT address/port chosen."
      },
      {
        "line": "msg=\"Allowed by Policy-3: SNAT\"",
        "meaning": "Matched policy ID 3 (accept) with SNAT."
      },
      {
        "line": "msg=\"SNAT 192.168.3.221->192.168.11.59:31925\"",
        "meaning": "SNAT applied to the packet."
      },
      {
        "line": "msg=\"Find an existing session, id-00000e90, reply direction\"",
        "meaning": "Return traffic matched the existing session: the path works both ways."
      },
      {
        "line": "msg=\"DNAT 192.168.11.59:31925-\" (line truncated in source)",
        "meaning": "Reverse NAT applied to the reply."
      }
    ],
    "annotated_output_ipsec": [
      {
        "line": "msg=\"Allowed by Policy-2: encrypt\"",
        "meaning": "Policy sends the traffic into a VPN."
      },
      {
        "line": "msg=\"enter IPsec tunnel-RemotePhase1\"",
        "meaning": "Packet handed to the tunnel."
      },
      {
        "line": "msg=\"encrypted, and send to 15.215.225.22 with source 66.236.56.226\"",
        "meaning": "ESP sent to the peer."
      }
    ],
    "drop_messages": [
      {
        "msg": "Denied by forward policy check",
        "meaning": "No matching policy (implicit deny, policy 0), a deny policy, or an unaccepted disclaimer."
      },
      {
        "msg": "Denied by forward policy check (policy 0)",
        "meaning": "Same, shown with policy 0; also seen with captive-portal auth (iprope_auth_portal_check ... act-drop)."
      },
      {
        "msg": "reverse path check fail, drop",
        "meaning": "RPF/anti-spoofing: no route back to the source via the ingress interface."
      },
      {
        "msg": "iprope_in_check() check failed, drop",
        "meaning": "Traffic to the FortiGate itself refused: allowaccess, trusted hosts, local-in policy, wrong admin port, or policy route/VIP using FortiGate's own IP."
      },
      {
        "msg": "iprope_in_check() check failed on policy 0, drop",
        "meaning": "No local-in match: dial-up auth group on both phase 1 and policy, SSL VPN source-address/geo restriction, or stale interface index."
      },
      {
        "msg": "No matching IPsec selector, drop",
        "meaning": "ESP/packet does not match any active phase 2 selector; check selectors, SA state on both peers, NAT on VPN policy."
      },
      {
        "msg": "Denied by quota check",
        "meaning": "Traffic shaper dropped the packet."
      }
    ],
    "no_matching_policy_note": "The literal text 'no matching policy' was not found in the sources; FortiOS reports this case as 'Denied by forward policy check'.",
    "version_notes": [
      "Before 4.0MR1 RPF drops showed no message (trace stopped after session allocation); all 7.x versions print 'reverse path check fail, drop'.",
      "No debug-flow syntax differences between 7.0, 7.2, 7.4 and 7.6 were found in the sources."
    ]
  },
  "debug_cleanup": [
    {
      "command": "diagnose debug disable",
      "effect": "Stops printing debug output to the console. Debugs keep running in the background.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ]
    },
    {
      "command": "diagnose debug reset",
      "effect": "Stops all debugs started earlier, in the foreground or background.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ]
    },
    {
      "command": "diagnose debug flow trace stop",
      "effect": "Stops the flow trace.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/54688/debugging-the-packet-flow",
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-basic-fortigate-connectivity-diagnostics-94884"
      ]
    },
    {
      "command": "diagnose debug flow filter clear  (filter6 clear for IPv6)",
      "effect": "Clears debug flow filters.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ]
    },
    {
      "command": "diagnose debug application <daemon> 0",
      "effect": "Turns off one daemon's debug (e.g. fnbamd 0).",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortigate-ldap-troubleshooting-and-debug-logs-created-by-fnbamd-98018"
      ]
    },
    {
      "command": "diagnose vpn ssl debug-filter clear",
      "effect": "Clears SSL VPN debug filters.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet",
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-ssl-vpn-troubleshooting-92346"
      ]
    },
    {
      "command": "diagnose sys session filter clear",
      "effect": "Clears the session filter so later list/clear commands are not limited by it.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortigate-session-table-information-98621"
      ]
    },
    {
      "command": "diagnose wad filter clear",
      "effect": "Clears WAD debug filters.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ]
    },
    {
      "command": "diagnose debug duration 0",
      "effect": "Caution, not cleanup: makes debug run indefinitely (default 30 minutes). Avoid leaving it set.",
      "source_url": [
        "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
      ]
    },
    {
      "command": "diagnose vpn ike log filter clear",
      "effect": "Clears active IKE debug log filters on FortiOS 7.4.1+ (7.0/7.2 used 'diagnose vpn ike log-filter clear'). Use 'diagnose vpn ike log filter list' to verify.",
      "source_url": [
        "https://community.fortinet.com/fortigate-3/troubleshooting-ipsec-site-to-site-tunnel-connectivity-97517"
      ]
    }
  ],
  "version_differences": [
    {
      "area": "SD-WAN",
      "change": "diagnose sys sdwan service (7.4.3 and earlier) renamed to service4/service6 (7.4.4+).",
      "source_url": "https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet"
    },
    {
      "area": "IPsec debug",
      "change": "diagnose vpn ike log-filter dst-addr4 replaced by diagnose vpn ike log filter rem-addr4 from 7.4.1; 'filter name <tunnel>' available in 7.4.x.",
      "source_url": "https://community.fortinet.com/fortigate-3/troubleshooting-ipsec-site-to-site-tunnel-connectivity-97517"
    },
    {
      "area": "Session filter",
      "change": "7.2.x+ adds vd-name, sintf, dintf, nsrc, nport, proto-state, session-state1/2, ext-* filters.",
      "source_url": "https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortigate-session-table-information-98621"
    },
    {
      "area": "SSL VPN",
      "change": "7.4: SSL VPN GUI hidden by default unless already configured; 7.2.12/7.4.8: removed on 50G/70G/90G; 7.6.0: removed on 2 GB RAM physical models; 7.6.3+: tunnel mode removed on all models (web mode = Agentless VPN).",
      "source_url": "https://community.fortinet.com/fortigate-3/troubleshooting-tip-ssl-vpn-troubleshooting-92346"
    },
    {
      "area": "SSL VPN diagnose",
      "change": "7.2.6+/7.4.1+: more 'diagnose vpn ssl' sub-options; SSL VPN hardware acceleration removed from 7.2.1.",
      "source_url": "https://community.fortinet.com/fortigate-3/troubleshooting-tip-ssl-vpn-troubleshooting-92346"
    },
    {
      "area": "VIP/IP pool",
      "change": "Local-IP treatment of VIP/IP pool addresses changed in 6.4.9/7.0.1 and reverted in 7.2.6 and 7.4.1.",
      "source_url": "https://community.fortinet.com/fortigate-3/technical-tip-arp-reply-setting-in-virtual-ip-ip-pool-94856"
    },
    {
      "area": "Local-in policy",
      "change": "7.6.0 adds GUI view of local-in policies (CLI only before).",
      "source_url": "https://community.fortinet.com/fortigate-3/common-drop-reasons-when-using-diagnose-debug-flow-commands-for-troubleshooting-and-possible-solutions-92826"
    },
    {
      "area": "DNS proxy",
      "change": "dnsproxy test menu: 7.0/7.2/7.4 add option 18; 7.6 adds 19 (nameserver cache) and renames 13/14.",
      "source_url": "https://community.fortinet.com/fortigate-3/technical-tip-fortigate-troubleshooting-dns-commands-94936"
    },
    {
      "area": "FortiGuard GUI",
      "change": "7.6.6+: licence status under System > FortiGuard Security Services.",
      "source_url": "https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortiguard-web-filtering-problems-98600"
    },
    {
      "area": "diagnose sys top",
      "change": "Sort keys documented differently: Admin Guide p/m vs cheat sheet Shift+C/Shift+M (not a version change; verify on device).",
      "source_url": "https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/232929/troubleshooting-high-cpu-usage"
    }
  ]
};
  root.FGT_DATASET = DATASET;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = DATASET;
  }
})(typeof window !== 'undefined' ? window : globalThis);
