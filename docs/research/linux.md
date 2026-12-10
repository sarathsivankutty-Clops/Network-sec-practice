# Linux troubleshooting commands

Curated list for the `linux` persona. It covers troubleshooting only. A `*` after a command means a script did not find it in the pages saved under `.firecrawl/net/`; check its man page before building it.

## Interface, address and route

| Command | Purpose |
|---|---|
| `ip addr` | Addresses |
| `ip link` | Link state |
| `ip route` | Routing table |
| `ip route get` | Route used for a destination |
| `ip neigh` | ARP table |
| `ethtool` | Speed, duplex, link |
| `nmcli` | NetworkManager state |
| `ifconfig` | Legacy interface view |
| `netstat -rn` | Legacy routing table |

## Reachability and path

| Command | Purpose |
|---|---|
| `ping` | Reachability and MTU test with `-M do -s` |
| `traceroute` | Path |
| `tracepath` | Path and MTU |
| `mtr` | Path with loss |
| `nc -zv`* | TCP port test |
| `curl -v`* | HTTP and TLS test |
| `wget` | Download test |
| `telnet` | TCP port test |
| `openssl s_client`* | TLS certificate chain |

## Name resolution

| Command | Purpose |
|---|---|
| `dig` | DNS query |
| `nslookup` | DNS query |
| `host` | DNS query |
| `resolvectl status` | Resolver configuration |
| `cat /etc/resolv.conf`* | DNS servers |
| `cat /etc/hosts`* | Static names |
| `getent hosts`* | Name resolution as applications see it |

## Sockets, capture and firewall

| Command | Purpose |
|---|---|
| `ss -tulpn`* | Listening ports and processes |
| `lsof -i` | Processes using the network |
| `tcpdump` | Packet capture |
| `iptables -L -n -v`* | Filter rules and counters |
| `nft list ruleset` | nftables rules |
| `firewall-cmd --list-all`* | firewalld zone |
| `ufw status` | Ubuntu firewall |
| `getenforce`* | SELinux mode |

## Services, logs and resources

| Command | Purpose |
|---|---|
| `systemctl status`* | Service state |
| `systemctl restart` | Restart a service |
| `journalctl -u`* | Service log |
| `dmesg`* | Kernel messages |
| `tail -f` | Follow a log file |
| `grep` | Search text |
| `ps aux`* | Processes |
| `top` | CPU and memory |
| `free -h`* | Memory |
| `df -h` | Disk space |
| `uptime` | Load |
| `timedatectl` | Time and synchronisation |
| `chronyc sources`* | NTP sources |
| `kinit`* | Get a Kerberos ticket |
| `ldapsearch`* | LDAP query |

## CLI behaviour the simulator must copy

- Commands are case-sensitive and not abbreviated. Tab completes.
- `sudo` is needed for capture and service changes.
- Pipes to `grep`, `head` and `tail`.
- Error: `bash: x: command not found`.
