(function (root) {
  'use strict';

  const { S, M, X, O, addGroup, bank } = root.FGT_EXAM_TOOLS || require('./helpers.js');
  const add = (task, source, qs) => addGroup('routing', 'rt', task, source, qs);
  const A = 'fortigate/8.0.2/administration-guide/';

  add('Static routing', `${A}139692/routing-concepts`, [
    S('A routing table holds two routes to the same network learned from different sources. Their prefix length is identical. What decides which one is injected into the routing table first?', 'The lower administrative distance', ['The lower priority value', 'The older route', 'The higher metric'], 'The most specific route always wins. For identical prefixes, the lower administrative distance is injected into the table.'),
    S('Two static default routes have the same distance. Route A has priority 5 and route B has priority 1. Which statement is correct?', 'Both are in the routing table, and route B is preferred', ['Only route A is in the routing table', 'Only route B is in the routing table', 'Both are used equally through ECMP'], 'Equal distance puts both routes in the table. The lower priority number then takes precedence.'),
    S('A WAN interface in DHCP mode retrieves a default gateway from the server. A static default route with default settings also exists. Which default route takes precedence?', 'The DHCP route, because its default distance is 5', ['The static route, because static routes always win', 'Both, because they are installed as ECMP', 'The static route, because its default distance is 1'], 'The DHCP-learned default route gets distance 5 by default, which beats the static default distance of 10.'),
    S('With default settings, what does the reverse path forwarding (RPF) check require for an incoming packet?', 'At least one active route back to the source through the incoming interface', ['The best route back to the source must use the incoming interface', 'A firewall policy that allows the reply direction', 'A static route to the source with distance 1'], 'The default feasible-path mode only needs one active route back to the source through the incoming interface.'),
    S('Which setting makes the FortiGate require that the best route back to the source uses the incoming interface?', 'set strict-src-check enable under config system settings', ['set src-check enable under config router static', 'set strict-src-check enable under config firewall policy', 'set asymroute enable under config system global'], 'Strict RPF is enabled per VDOM with strict-src-check in config system settings.'),
    M('Which two statements about a destination match are correct?', ['The most specific route takes precedence over a less specific one', 'A route to 0.0.0.0/0 is the least specific route in the table'], ['A default route with a lower distance beats a more specific route', 'Priority is compared before prefix length'], 'Prefix length is evaluated first. Distance and priority only separate routes to the same destination.')
  ]);

  add('Static routing', `${A}25967/equal-cost-multi-path`, [
    M('Which two conditions must static routes meet to be load-balanced with ECMP?', ['The same destination', 'The same distance and priority'], ['The same outgoing interface', 'The same gateway address'], 'ECMP needs routes with the same destination and the same costs. For static routes, the costs are distance and priority.'),
    S('What is the default ECMP load-balancing algorithm for IPv4?', 'source-ip-based', ['weight-based', 'source-dest-ip-based', 'usage-based'], 'source-ip-based is the default: sessions from one source IP use the same path.'),
    X('Match each ECMP algorithm to its behaviour.', [['source-ip-based', 'Sessions from one source address use the same path'], ['weight-based', 'Sessions are shared according to interface weights'], ['usage-based', 'The next link is used after a bandwidth threshold is exceeded'], ['source-dest-ip-based', 'Sessions with the same source and destination pair use the same path']], 'These are the four ECMP modes available outside SD-WAN.'),
    S('Where is the IPv4 ECMP algorithm configured once SD-WAN is enabled?', 'set load-balance-mode under config system sdwan', ['set v4-ecmp-mode under config system settings', 'set ecmp-mode under config router static', 'set algorithm under config firewall policy'], 'With SD-WAN enabled, the v4-ecmp-mode option is not available and ECMP is set under the SD-WAN settings.')
  ]);

  add('SD-WAN', `${A}87794/use-sd-wan-rules-for-wan-link-selection-with-load-balancing`, [
    O('Order the steps to put two WAN links into service with SD-WAN from the CLI.', ['Enable SD-WAN and add the interfaces as members', 'Create a manual SD-WAN rule that lists the members', 'Create a static route that uses the SD-WAN zone', 'Create a firewall policy from the LAN to the SD-WAN zone'], 'This is the order of the documented example. Members must exist before rules, routes and policies can use them.'),
    S('Which static route setting sends a default route through SD-WAN?', 'set sdwan-zone "virtual-wan-link"', ['set device "sdwan"', 'set dynamic-gateway enable', 'set gateway virtual-wan-link'], 'The static route refers to the SD-WAN zone instead of a single device and gateway.')
  ]);

  add('SD-WAN', `${A}818746/sd-wan-related-diagnose-commands`, [
    S('The command diagnose sys sdwan health-check shows "Seq(2 R160): state(dead), packet-loss(100.000%)". What does it mean?', 'Member 2 is failing the health check probes', ['Member 2 is disabled by an administrator in the policy', 'Member 2 is alive but exceeds the latency target', 'The health check server is configured twice'], 'state(dead) with 100% packet loss means no probe replies are coming back on that member.')
  ]);

  add('SD-WAN', `${A}584396/sd-wan-performance-sla`, [
    S('What happens when an SD-WAN member link fails all of its health checks?', 'Routes on that link are removed from load balancing and traffic uses other links', ['The interface is administratively shut down', 'The firewall policies using the zone are disabled', 'Sessions on all members are cleared and SD-WAN stops'], 'A performance SLA removes the routes of a failed link, and restores them when the link passes again.')
  ]);

  add('Static routing', 'fortigate/8.0.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet', [
    S('Which command shows link monitoring statistics?', 'diagnose test application lnkmtd 3', ['diagnose sys link-monitor traffic', 'get router info link', 'diagnose debug application ike -1'], 'lnkmtd is the link monitor daemon, and test level 3 shows its statistics.')
  ]);

  if (typeof module !== 'undefined' && module.exports) module.exports = bank;
})(typeof window !== 'undefined' ? window : globalThis);
