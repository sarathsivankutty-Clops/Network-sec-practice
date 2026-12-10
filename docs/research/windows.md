# Windows PC and Windows Server troubleshooting commands

Curated list for the `windows` persona. It covers troubleshooting only. A `*` after a command means a script did not find it in the pages saved under `.firecrawl/net/`; check it against Microsoft documentation before building it. The full list of built-in console commands is at <https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands> (saved as `.firecrawl/net/ms-windows-commands.md`).

## PC and server: network (cmd)

| Command | Purpose |
|---|---|
| `ipconfig` | Address, mask, gateway |
| `ipconfig /all` | DHCP server, DNS, MAC, lease |
| `ipconfig /release` | Release the DHCP lease |
| `ipconfig /renew` | Request a new lease |
| `ipconfig /flushdns` | Clear the resolver cache |
| `ipconfig /displaydns`* | Show the resolver cache |
| `ipconfig /registerdns`* | Register in DNS |
| `ping` | Reachability |
| `tracert` | Path |
| `pathping` | Path with loss per hop |
| `nslookup` | DNS query |
| `arp -a` | ARP cache |
| `route print` | Routing table |
| `route add` | Add a route |
| `netstat -ano` | Connections with process IDs |
| `getmac` | MAC addresses |
| `hostname` | Computer name |
| `nbtstat` | NetBIOS names |
| `netsh interface ip show config`* | Interface configuration |
| `netsh winsock reset`* | Reset Winsock |
| `netsh advfirewall show allprofiles`* | Host firewall state |
| `netsh wlan show interfaces` | Wireless state |
| `net use`* | Mapped drives |
| `net view`* | Shares on a host |
| `net time`* | Time of a server |
| `curl` | HTTP test |
| `telnet` | TCP port test (optional feature) |

## PC: identity, policy and system (cmd)

| Command | Purpose |
|---|---|
| `whoami /groups`* | Group membership in the token |
| `gpupdate /force`* | Reapply Group Policy |
| `gpresult /r`* | Applied policies |
| `klist` | Kerberos tickets |
| `klist purge`* | Clear tickets |
| `nltest /dsgetdc`* | Which domain controller is used |
| `nltest /sc_query`* | Secure channel state |
| `systeminfo` | OS and domain |
| `tasklist` | Processes |
| `taskkill` | End a process |
| `sc query` | Service state |
| `certutil -store`* | Certificate stores |
| `w32tm /query /status` | Time source and offset |
| `wevtutil` | Event logs |

## PowerShell: network

| Command | Purpose |
|---|---|
| `Test-NetConnection` | Ping or TCP port test |
| `Test-Connection` | Ping |
| `Resolve-DnsName` | DNS query |
| `Get-NetIPConfiguration` | Address summary |
| `Get-NetIPAddress` | Addresses |
| `Get-NetAdapter` | Adapter state |
| `Get-NetRoute` | Routing table |
| `Get-NetNeighbor` | ARP and neighbor cache |
| `Get-NetTCPConnection` | Connections |
| `Get-DnsClientServerAddress` | Configured DNS servers |
| `Get-NetFirewallRule` | Host firewall rules |
| `Get-Service`* | Services |
| `Restart-Service`* | Restart a service |
| `Get-WinEvent`* | Event logs |
| `Get-EventLog`* | Classic event logs |

## Server: Active Directory

| Command | Purpose |
|---|---|
| `dcdiag` | Domain controller health tests |
| `dcdiag /test:dns` | DNS tests |
| `repadmin /replsummary`* | Replication summary |
| `repadmin /showrepl` | Replication partners and errors |
| `repadmin /syncall` | Force replication |
| `netdom query fsmo` | Role holders |
| `nltest /dclist`* | Domain controllers |
| `dsquery` | Directory query |
| `net user /domain`* | Domain account state |
| `net group /domain`* | Domain groups |
| `Get-ADUser`* | User object and lockout |
| `Get-ADGroupMember`* | Group members |
| `Get-ADComputer`* | Computer object |
| `Get-ADDomainController`* | Domain controllers |
| `Unlock-ADAccount`* | Unlock a user |
| `Test-ComputerSecureChannel`* | Trust with the domain |

## Server: DNS, DHCP, RADIUS, web, certificates

| Command | Purpose |
|---|---|
| `dnscmd /enumzones`* | Zones |
| `Get-DnsServerZone`* | Zones |
| `Get-DnsServerResourceRecord` | Records |
| `Add-DnsServerResourceRecordA`* | Add an A record |
| `Get-DnsServerForwarder`* | Forwarders |
| `Get-DhcpServerv4Scope` | Scopes |
| `Get-DhcpServerv4ScopeStatistics` | Free addresses |
| `Get-DhcpServerv4Lease` | Leases |
| `Get-DhcpServerv4OptionValue`* | Gateway and DNS options |
| `Get-DhcpServerInDC`* | Authorised DHCP servers |
| `netsh nps show`* | Network Policy Server configuration |
| `Get-Website`* | IIS sites |
| `certutil -verify`* | Certificate chain check |

## CLI behaviour the simulator must copy

- Commands and switches are not case-sensitive. Abbreviations are not accepted in cmd.
- `/?` shows help in cmd. PowerShell uses `Get-Help`.
- `| findstr` and `| Select-String` filter output.
- cmd error: `'x' is not recognized as an internal or external command, operable program or batch file.`
