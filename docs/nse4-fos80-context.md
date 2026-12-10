# NSE 4 (FortiOS 8.0) practice lab: research context

Compiled 2026-12-04. Reuse this file before planning or building NSE 4 content. Re-check the official pages before booking the exam, because Fortinet changes them.

**Decision made:** target the NSE 4 FortiOS **8.0** Administrator exam. Nothing else about scope or design is decided yet.

## 1. Where the sources live

| Source | Location | Trust |
|---|---|---|
| Fortinet "FortiOS 8.0 Troubleshooting Cheat Sheet" (6 pages) | `docs/FortiOS-8.0-Troubleshooting_Cheat_Sheet.pdf`, text copy in `.firecrawl/fos80/cheatsheet-8.0.txt` | Official |
| Saved 8.0 admin guide pages, release notes | `.firecrawl/fos80/*.md` (each starts with its source URL) | Official. Files under about 1 KB are stubs: use the URL, not the content |
| NSE program change article (smenode-labs) | `.firecrawl/fos80/smenode-labs.com-*.md` | Third party. It predates the 8.0 exam becoming available |
| Official exam page | https://training.fortinet.com/local/staticpage/view.php?page=fortios_administrator_exam | Official |
| Official course page | https://training.fortinet.com/local/staticpage/view.php?page=library_fortios-administrator | Official |
| Certification page | https://training.fortinet.com/local/staticpage/view.php?page=nse_4 | Official |

The Fortinet exam page needs `onlyMainContent: false` and a wait of about 5 seconds when scraped, otherwise only the header returns.

## 2. Exam facts

| Item | Value |
|---|---|
| Exam | Fortinet NSE 4 - FortiOS 8.0 Administrator (product version 8.0.0), status "Available" |
| Questions / time | 50–60 questions, 100 minutes |
| Question types | Multiple choice and drag-and-drop; includes operational scenarios, configuration extracts and troubleshooting captures |
| Scoring | Pass or fail. An answer must be 100% correct for credit; no deduction for wrong answers. A passing score is not published on these pages |
| Language | English |
| Delivery | Pearson test centres or OnVUE |
| Retake | Wait 15 days after a fail |
| Certification validity | 2 years |
| Renewal | Next NSE 4 exam version, the online recertification assessment (if eligible), an NSE 7 certification, or an NSE 8 practical pass |
| Recommended experience | 1–2 years networking, 0–1 year network security, at least 6 months hands-on FortiGate |
| Previous version | 7.6 exam available until 2027-02-28 |

On 2026-07-15 Fortinet retired the FCF/FCA/FCP/FCSS/FCX names and returned to NSE levels (third-party summary of Fortinet's transition rules).

## 3. Exam blueprint (8.0)

### Deployment and system configuration (25–35%)

| Task | Details |
|---|---|
| Initial configuration | Factory defaults; FortiGuard licences; administrative access; DHCP server; config backup and restore; firmware upgrades; FortiAI and Gen AI CLI integration |
| Log settings and diagnosis with logs | Log workflow; storage options; FortiAnalyzer registration; viewing and searching; session helper statistics; telemetry/visibility hooks |
| FGCP HA cluster | HA basics; setting changes; session synchronization; HA management interface; typical operation; cluster firmware upgrade |
| Resource and connectivity issues | Abnormal behaviour monitoring; physical and network layer; sniffer and debug flow; high CPU and memory; conserve mode |
| FortiGate VM, AWS and Azure | Public cloud threats; Fortinet cloud solutions; FortiGate VMs; automation-ready configurations; telemetry address |
| FortiSASE | Remote work challenges; SASE architecture; components; security features; ZTNA integration; identity and tagging; DLP for GenAI chatbots; FortiData labels; OCR on DLP; tag-based ZTNA |

### Firewall policies and authentication (20–25%)

| Task | Details |
|---|---|
| Firewall policies | Policies; inspection modes; traffic logs; tags on addresses and policies; dynamic tags; color/tag-based organization |
| SNAT and DNAT | SNAT configuration; DNAT with virtual IPs |
| Firewall authentication | Remote LDAP; remote RADIUS; active and passive; user monitoring in GUI |
| FSSO | DC agent mode; collector agent; login issues; FSSO vs ZTNA identity; FortiIdentity Cloud and SSO |

### Content inspection (25–30%)

| Task | Details |
|---|---|
| Encrypted traffic and certificates | Full SSL/SSH inspection outbound; private CA on endpoints; certificate issues; TLS 1.3 VPN key negotiation |
| Inspection modes and web filtering | Flow vs proxy; certificate inspection; profiles in both modes; FortiGuard categories; URL filters; troubleshooting; DLP blocking GenAI chatbots |
| Application control | Profile mode; event monitoring; traffic matching issues |
| Antivirus | Flow and proxy profiles; protocol options; logs; common issues; DLP blocking GenAI chatbots |
| IPS | Sensors; high-CPU issues; DLP and GenAI awareness; AI/ML DNS tunneling detection; FortiGuard Extended SaaS DB |

### Routing (10–15%)

| Task | Details |
|---|---|
| Static routing | Static routes; routing table; redundancy and load balancing |
| SD-WAN | Concepts and use cases; configuration; routing behaviour; link usage and quality; underlay bandwidth based steering |

### VPNs (10–15%)

| Task | Details |
|---|---|
| Meshed or partially redundant IPsec | Concepts; IPsec v2; wizard; redundant VPN between two FortiGates; logs; troubleshooting; TLS 1.3 based VPN negotiation; quantum-safe IPsec |

### What changed from the 7.6 exam

- Deployment and system configuration weight rose from 20–25% to 25–35%.
- Question count rose from 50–55 to 50–60. Japanese is not listed for 8.0.
- New topics: FortiAI/Gen AI CLI, session helper statistics, telemetry, tags and dynamic tags, FSSO vs ZTNA identity, FortiIdentity Cloud, GenAI DLP, AI/ML DNS tunneling detection, Extended SaaS DB, TLS 1.3 VPN, quantum-safe IPsec, SD-WAN underlay bandwidth steering, SASE identity/tag/OCR/FortiData items.
- FortiGate CNF was replaced by FortiGate VM in AWS and Azure.

### Official preparation resources

- FortiOS 8.0 Administrator course: 24 hours (13 lecture, 11 lab). Agenda: system and network settings; logging and monitoring; firewall policies and NAT; routing; firewall authentication; FSSO; certificate operations; antivirus; web filtering; IPS and application control; IPsec VPN; SD-WAN; HA; diagnostics and troubleshooting; cloud; FortiSASE. https://training.fortinet.com/course/view.php?id=92277
- Sample questions are available inside the Fortinet Training Institute course.
- https://docs.fortinet.com/document/fortigate/8.0.0/administration-guide
- https://docs.fortinet.com/document/fortigate/8.0.0/new-features
- https://docs.fortinet.com/document/fortisase/latest/mature-administration-guide (Introduction, Network, Client onboarding)
- FortiGate Public Cloud 8.0.0 AWS and Azure administration guides (single FortiGate-VM deployment)

Do not use exam dump sites as content. Their questions are unverifiable and using them breaks certification exam rules.

## 4. CLI reference from the 8.0 cheat sheet

The PDF is the authority for command descriptions. This is the exam-relevant subset.

**Debug control:** `diagnose debug reset` | `enable` | `disable` (debugs keep running in background; `reset` stops them) | `diagnose debug duration 0` (default duration is 30 minutes).

**System and resources:** `get system status`; `get system performance status`; `execute time`; `execute tac report`; `diagnose sys top {s} {n} {i}` (Shift+C CPU sort, Shift+M memory sort); `diagnose debug crashlog read`; `diagnose sys process pidof <daemon>`; `diagnose sys kill 11 <pid>`; `diagnose sys session stat`; `diagnose sys session exp-stat`; `diagnose hardware sysinfo memory`; `diagnose debug config-error-log read`; `execute factoryreset [keepvmlicense]`; `execute factoryreset2 [keepvmlicense]`.

**Network:** `execute ping-options` / `ping`; `execute traceroute`; `get system arp`; `diagnose ip arp list`; `get system interface`; `get sys interface physical`; `diagnose hardware deviceinfo nic <interface>`; `diagnose netlink brctl list`.

**Sniffer:** `diagnose sniffer packet <interface> <'filter'> <verbose> <count> <a|l>`.

**Debug flow:** `diagnose debug flow filter clear`; `diagnose debug flow filter <filter>`; `diagnose debug flow show function-name enable`; `diagnose debug flow show iprope enable`; `diagnose debug console timestamp enable`; `diagnose debug flow trace start <n>`; IPv6 variants `filter6`, `start6`.

**Session and policy:** `diagnose sys session filter <filter>`; `diagnose sys session list`; `diagnose sys session clear`; `diagnose firewall iprope list`.

**Routing:** `get router info routing-table all` | `database`; `get router info kernel`; `diagnose ip route list`; `get router info protocols`; BGP, OSPF, BFD and multicast commands are in the PDF.

**SD-WAN:** `diagnose sys sdwan health-check status`; `diagnose sys sdwan service4` / `service6`; `diagnose sys sdwan member`; `diagnose firewall proute list`; `diagnose sys link-monitor status`; `diagnose debug application link-monitor -1`.

**Authentication and FSSO:** `diagnose firewall auth filter` / `list`; `diagnose wad user list`; `diagnose debug application fnbamd -1`; `diagnose debug application authd -1`; `diagnose test authserver ldap <server> <user> <password>`; `diagnose test authserver radius <server> <auth_type> <user> <password>` (password visible in clear text); `diagnose debug fsso-polling detail` | `summary` | `user`; `diagnose debug authd fsso list` | `server-status` | `refresh-logons`; `diagnose debug application authd 8256`; `execute fsso refresh` (can cause an outage); `diagnose debug application samld -1`.

**IPsec:** `diagnose vpn ike gateway list`; `diagnose vpn tunnel list`; `get vpn ipsec tunnel summary` | `details`; `diagnose vpn tunnel flush [name]`; `diagnose vpn ike gateway clear|flush [name <name>]`; `diagnose vpn ike log filter <filter>`; `diagnose debug application ike -1`; `diagnose vpn ipsec status`; `diagnose vpn ike restart`.

**HA:** `get system ha status`; `diagnose sys ha status`; `diagnose sys ha checksum cluster` | `show <vdom>` | `recalculate`; `execute ha manage <index> <username>`; `diagnose sys ha reset-uptime`; `diagnose sys ha history read`; `execute ha synchronize start|stop`; `diagnose debug application hatalk|hasync|harelay -1`.

**UTM:** web filter `diagnose debug urlfilter <filter>`, `diagnose debug application urlfilter -1`, `diagnose test application urlfilter <option>`; DNS `diagnose debug application dnsproxy -1`; IPS and app control `diagnose ips filter set "host <ip> and port <port>"`, `diagnose ips debug enable all`; flow AV `diagnose ips debug enable av`, `diagnose sys scanunit debug all enable`; proxy AV `diagnose wad debug enable category scan`; IPS engine `diagnose test application ipsmonitor 1|2|13|97|98|99`; WAD `diagnose test application wad 1000|2|99`, `diagnose wad filter`.

**FortiGuard:** `diagnose webfilter fortiguard statistics`; `diagnose debug rating`; `diagnose debug application update -1`; `execute update-now`; `diagnose autoupdate status` | `versions`.

**Logging:** `execute log filter <filter>`; `execute log filter dump`; `execute log display`; `execute log delete`; `diagnose log test`; `diagnose debug application miglogd -1`; `execute log fortianalyzer test-connectivity`.

**ZTNA:** `diagnose endpoint fctems test-connectivity <EMS>`; `execute fctems verify <EMS>`; `diagnose debug app fcnacd -1`; `diagnose firewall dynamic list`.

Also in the PDF but outside the blueprint: multicast, managed FortiSwitch, managed FortiAP, traffic shaping, SIP, CPU profiling, hardware tests.

**Discrepancy to verify:** the cheat sheet writes `diagnose sys sdwan health-check status`; the 8.0.2 admin guide samples show `diagnose sys sdwan health-check [name]`. A simulator should accept both.

## 5. Facts worth testing, from saved 8.0 pages

- **RPF:** default is feasible-path (any active route back through the incoming interface). Strict: `config system settings` > `set strict-src-check enable`. Per interface disable: `set src-check disable`. (`...139692-routing-concepts.md`)
- **Conserve mode:** defaults extreme 95%, red 88% (enter), green 82% (leave). `av-failopen {pass|off|one-shot}`, default `pass`. `config ips global` > `set fail-open`, default disable (new flow-inspected sessions dropped). Status: `diagnose hardware sysinfo conserve`. (`...194558-conserve-mode.md`)
- **Sniffer verbosity:** 1 headers; 2 plus IP data; 3 plus Ethernet data; 4–6 the same with interface names. Timestamp `a` UTC, `l` local, otherwise relative. (`...680228-...md`)
- **Debug flow:** does not show NP6/NP7 offloaded traffic. (`...54688-...md`)
- **SSL inspection:** preloaded profiles `certificate-inspection`, `deep-inspection`, `no-inspection` (read-only) and `custom-deep-inspection`. (`...929997-...md`)
- **Inspection modes:** flow pattern-matches snapshots; proxy reconstructs content. Video filter, inline CASB, ICAP, WAF and SSH filter are not available in flow-mode policies. (`...922096-...md`)
- **FSSO:** collector agent to FortiGate TCP 8000; DC agents to collector UDP 8002; up to five collector agents. (`...450337-fsso.md`)

## 6. Sample output coverage

Realistic labs need real output. Do not invent it.

| Area | Verified sample captured | File id |
|---|---|---|
| Debug flow (HTTP, IPsec) | Yes | 54688 |
| Sniffer | Yes | 680228 |
| IPsec gateway/tunnel list | Yes | 44240 |
| SD-WAN health-check, member, service4 | Yes | 818746 |
| HA status and sync | Yes | 63913 |
| Conserve mode | Yes | 194558 |
| Routing table, RPF behaviour | Partly | 139692 |
| Permanent trial licence activation | Yes | 441460 |
| Authentication, FSSO debugs | **No** | |
| Web filter, antivirus, IPS, app control debugs and logs | **No** | |
| Firewall policy, SNAT, VIP configuration | **No** (URLs below) | |
| Logging, FortiAnalyzer | **No** | |
| FortiSASE, cloud, FortiAI, certificates | **No** | |

Some doc samples are old output reused in the 8.0 guide (2022–2023 dates, older builds). Label them "docs" provenance, not "captured on 8.0".

Config-CLI pages saved later on 2026-12-04 into `.firecrawl/fos80/`: SD-WAN CLI setup (256518), HA active-passive setup (900885), VIPs (443514), destination NAT (728694), dynamic SNAT (29961), CLI error codes (257686), web filter profile (267887, mostly GUI), IPS sensor (583477, mostly GUI), RADIUS (759080), LDAP (102264, mostly GUI). They are therefore already captured where they appear in the list below. Build plan: `docs/superpowers/specs/2026-12-04-nse4-labs-design.md`.

URLs listed at first research time:

- Destination NAT: https://docs.fortinet.com/document/fortigate/8.0.2/administration-guide/728694/destination-nat
- Dynamic SNAT: https://docs.fortinet.com/document/fortigate/8.0.2/administration-guide/29961/dynamic-snat
- Central SNAT: https://docs.fortinet.com/document/fortigate/8.0.2/administration-guide/421028/central-snat
- Hairpin NAT: https://docs.fortinet.com/document/fortigate/8.0.2/administration-guide/736522/hairpin-nat
- LDAP server: https://docs.fortinet.com/document/fortigate/8.0.3/administration-guide/102264/configuring-an-ldap-server
- RADIUS server: https://docs.fortinet.com/document/fortigate/8.0.2/administration-guide/759080/configuring-a-radius-server
- Log settings and targets: https://docs.fortinet.com/document/fortigate/8.0.2/administration-guide/250999/log-settings-and-targets
- FortiAI and CLI Code Lab: https://docs.fortinet.com/document/fortigate/8.0.2/administration-guide/18007/fortiai-assistant-and-cli-code-lab
- GenAI application control: https://docs.fortinet.com/document/fortigate/8.0.2/administration-guide/679448/protecting-genai-access-using-application-control
- Data loss prevention: https://docs.fortinet.com/document/fortigate/8.0.2/administration-guide/153498/data-loss-prevention
- FortiOS 8.0 new features index: https://docs.fortinet.com/document/fortigate/8.0.0/new-features/770045/overview

## 7. Real-device practice (FortiGate VM evaluation licence)

From https://docs.fortinet.com/document/fortigate/8.0.2/administration-guide/441460/permanent-trial-mode-for-fortigate-vm :

- Permanent, one free copy per FortiCloud account.
- Maximum 1 CPU, 2 GB RAM, three interfaces, three firewall policies, three routes, two VDOMs.
- No FortiCare, no FortiGuard.

Inference: it suits policy, NAT, routing and CLI practice. FortiGuard-dependent content inspection cannot be fully practised, and a two-node HA cluster needs more than the single free copy. A simulator should cover those gaps first.

## 8. Reference platform: PingMyNetwork (Cisco)

Researched 2026-12-04 from public pages; no lab was run.

- Offer: short text lessons, browser CLI labs, flashcards, exam simulator, free sandbox. About 207 lessons and 48 labs on the CCNA path; 123 labs listed site-wide.
- Lab loop: one-line objective and topology figure, open scenario, configure and verify, obtain a validation flag, enter it.
- Other formats: free-form drag-and-drop sandbox; a 3D NOC incident scenario; daily event challenges.
- Pricing: free tier (24 labs, 10-question simulator); Premium $19/month list, billed yearly.
- Reviewer complaints: CLI command limits, cost, heavy gamification.

Borrow the structure only. Do not copy its content.

## 9. What this repository already has

See `CLAUDE.md` and `docs/ui-contract.md`. Offline `file://` app with 12 troubleshooting tickets, 15 configure-and-verify labs, an exam simulator (159 sourced questions), recall quiz and progress tracking. On 2026-12-04: engine tests 22 passed, lab tests 27 passed, exam tests 8 passed.

Remaining gaps:

- TKT-001 to TKT-004 and the 48-command dataset are still labelled FortiOS 7.4 and not yet checked against 8.0.
- No FSSO ticket or lab (FSSO is covered by exam questions only).
- FortiSASE, public cloud and FortiAI topics have exam questions only.
- Lab and ticket output tiered `synthetic` or `adapted` has not been checked on a real 8.0 device.
- Lab and exam results are not shown on the Progress page. An unfinished exam is lost on reload.
- The dataset sourcing rule still applies: only commands and output found in cited sources; mark gaps "not found".

## 10. Open questions for design

1. Exam target date.
2. Audience: personal study only, or shared with others.
3. First deliverable: exam simulator, content for the missing domains, or configure-and-verify labs.
4. Whether to stay offline and dependency-free.
5. Whether a FortiGate VM will be used beside the simulator.

## 11. Research limits

- Reddit pages could not be scraped, so no candidate experience reports are included.
- Official course material and sample questions need a Fortinet Training Institute login and were not read.
- FortiSASE, public cloud, FortiAI, certificate and UTM debugging topics are only listed, not researched in depth.
- Most saved admin guide pages are 8.0.2 or 8.0.3; the exam states product version 8.0.0.
