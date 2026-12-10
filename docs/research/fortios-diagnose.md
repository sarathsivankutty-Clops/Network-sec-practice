# FortiOS 8.0.3 `diagnose` commands

4538 commands in 80 groups, extracted by script from the official CLI Reference: <https://fortinetweb.s3.amazonaws.com/docs.fortinet.com/v2/attachments/618862e1-3462-11f1-b31d-02356ffb40d9/FortiOS-8.0.3-CLI_Reference.pdf>.
The reference gives syntax and a short description. It gives no sample output.

## Groups

- `diagnose alertconsole`: 4
- `diagnose antivirus`: 10
- `diagnose automation`: 9
- `diagnose autoupdate`: 5
- `diagnose azure`: 1
- `diagnose bluetooth`: 31
- `diagnose bypass-mode`: 4
- `diagnose casb`: 9
- `diagnose central-mgmt`: 5
- `diagnose cid`: 20
- `diagnose clearpass`: 6
- `diagnose cp`: 20
- `diagnose debug`: 359
- `diagnose disktest`: 10
- `diagnose dpdk`: 18
- `diagnose dsl`: 10
- `diagnose emailfilter`: 7
- `diagnose endpoint`: 82
- `diagnose ethernet-oam`: 1
- `diagnose extender`: 3
- `diagnose fdsm`: 29
- `diagnose ffdb-fqdn`: 3
- `diagnose firewall`: 273
- `diagnose forticare`: 8
- `diagnose fortiguard-resources`: 53
- `diagnose fortinet-secure-module`: 11
- `diagnose fortitoken`: 4
- `diagnose fortitoken-cloud`: 12
- `diagnose fortiview`: 5
- `diagnose geoip`: 8
- `diagnose hardware`: 129
- `diagnose http_authd`: 12
- `diagnose internet-service`: 7
- `diagnose internet-service6`: 4
- `diagnose internet-service-name`: 3
- `diagnose ip`: 203
- `diagnose ips`: 221
- `diagnose ipv6`: 109
- `diagnose l2vpn`: 11
- `diagnose lldp`: 23
- `diagnose log`: 20
- `diagnose lpmd`: 4
- `diagnose netlink`: 36
- `diagnose nodejs`: 10
- `diagnose npd`: 8
- `diagnose npu`: 280
- `diagnose oci`: 1
- `diagnose on-demand-sniffer`: 4
- `diagnose poe`: 14
- `diagnose radiusd`: 1
- `diagnose report`: 8
- `diagnose report-runner`: 5
- `diagnose report-runner-v2`: 7
- `diagnose rsso`: 8
- `diagnose saas`: 5
- `diagnose settings`: 2
- `diagnose sfp-dsl`: 1
- `diagnose sladb`: 3
- `diagnose sniffer`: 14
- `diagnose snmp`: 15
- `diagnose switch-controller`: 90
- `diagnose sys`: 1214
- `diagnose test`: 116
- `diagnose tpm`: 9
- `diagnose traffictest`: 7
- `diagnose user`: 26
- `diagnose user-device-store`: 62
- `diagnose vendor-mac`: 4
- `diagnose vmware`: 1
- `diagnose voice-controller`: 3
- `diagnose vpn`: 176
- `diagnose wacs`: 3
- `diagnose wad`: 561
- `diagnose wadbd`: 3
- `diagnose waf`: 2
- `diagnose webfilter`: 23
- `diagnose web-svc`: 20
- `diagnose web-ui`: 24
- `diagnose wireless-controller`: 4
- `diagnose wpa`: 2

## diagnose alertconsole

| Syntax | Description |
|---|---|
| `diagnose alertconsole clear` | Clear alert messages. |
| `diagnose alertconsole fgd-retrieve` | Retrieve FortiGuard alerts. |
| `diagnose alertconsole list` | List current alert messages. |
| `diagnose alertconsole test` | Generate alert messages. |

## diagnose antivirus

| Syntax | Description |
|---|---|
| `diagnose antivirus database-info` | AntiVirus database info. |
| `diagnose antivirus outbreak-prevention` | FortiGuard - Virus Outbreak Prevention statistics and reporting. |
| `diagnose antivirus outbreak-prevention statistics` | Cache and daemon statistics. |
| `diagnose antivirus outbreak-prevention statistics flush` | Flush daemon and cache statistics. |
| `diagnose antivirus outbreak-prevention statistics list` | Display cache and daemon statistics. |
| `diagnose antivirus quarantine` | Quarantine functions. |
| `diagnose antivirus quarantine delete <checksum>` | Delete a file in quarantine. |
| `diagnose antivirus quarantine list <value>` | List the files in quarantine. |
| `diagnose antivirus quarantine purge` | Delete all quarantined files. |
| `diagnose antivirus test` | AV Engine diagnostic command to pass into the AV Engine. |

## diagnose automation

| Syntax | Description |
|---|---|
| `diagnose automation add` | Add internal automation setting. |
| `diagnose automation add action <name> <setting>` | Add internal automation action. |
| `diagnose automation add ems-debug <request-id> <ems-server> <port> <vdom> <request-json>` | Add ems-debug session. |
| `diagnose automation add stitch <name> <setting>` | Add internal automation stitch. |
| `diagnose automation del action <name>` | Type Delete internal automation action.                string |
| `diagnose automation del ems-debug <request-id>` | stop ems-debug session. |
| `diagnose automation del stitch <name>` | Delete internal automation stitch. |
| `diagnose automation del trigger <name>` | Delete internal automation trigger. |
| `diagnose automation test` | Test automation stitches. |

## diagnose autoupdate

| Syntax | Description |
|---|---|
| `diagnose autoupdate downgrade` | Update object downgrade status. |
| `diagnose autoupdate downgrade disable` | Disable Update object downgrade. |
| `diagnose autoupdate downgrade enable` | Enable Update object downgrade. |
| `diagnose autoupdate status` | Status of automatic updates. |
| `diagnose autoupdate versions` | Update object versions. |

## diagnose azure

| Syntax | Description |
|---|---|
| `diagnose azure events migration` | Show migration events. |

## diagnose bluetooth

| Syntax | Description |
|---|---|
| `diagnose bluetooth bootloader <arg>` | enable/disable bootloader |
| `diagnose bluetooth cap <arg>` | Set caparray delta |
| `diagnose bluetooth command <arg>` | cutomer hci command |
| `diagnose bluetooth enable <arg>` | enable bluetooth |
| `diagnose bluetooth ext_enhanced_modem_hop_tx <arg>` | ptm ext modem hop transmit (modulated test) |
| `diagnose bluetooth ext_enhanced_modem_rx <arg>` | ptm ext modem receive |
| `diagnose bluetooth ext_enhanced_modem_tx <arg>` | ptm ext modem transmit (unmodulated test) |
| `diagnose bluetooth ext_modem_end` | ptm ext modem end |
| `diagnose bluetooth ext_modem_tx <arg>` | ptm ext modem transmit |
| `diagnose bluetooth ext_tx_power <arg>` | ext tx power |
| `diagnose bluetooth ext_tx_power_dbm_cmd <arg>` | ptm ext tx power dbm cmd |
| `diagnose bluetooth force_bt_reset` | force to reset Bluetooth mode |
| `diagnose bluetooth get_bt_adv_txpower` | get Bluetooth advertising txpower |
| `diagnose bluetooth get_bt_castname` | get Bluetooth parameter |
| `diagnose bluetooth get_bt_mac` | get Bluetooth MAC |
| `diagnose bluetooth get_bt_name` | get Bluetooth name |
| `diagnose bluetooth get_bt_rf_fe_mode_and_bias` | get Bluetooth RF FE mode and bias |
| `diagnose bluetooth get_bt_state` | get Bluetooth state |
| `diagnose bluetooth get_bt_update` | Check Bluetooth Firmware Update |
| `diagnose bluetooth get_bt_version` | get Bluetooth firmware revision |
| `diagnose bluetooth le_msic_packet_size <arg>` | ptm le msic packet size |
| `diagnose bluetooth le_receive_test <arg>` | ptm le receive test |
| `diagnose bluetooth le_transmit_test <arg>` | ptm le transmit test |
| `diagnose bluetooth program <arg>` | program bluetooth firmware |
| `diagnose bluetooth ptm` | ptm mode enable |
| `diagnose bluetooth ptm_power <arg>` | ptm power |
| `diagnose bluetooth set_bt_name <arg>` | set Bluetooth name |
| `diagnose bluetooth set_bt_rxgain <arg>` | set Bluetooth rxgain |
| `diagnose bluetooth status` | bootloader status |
| `diagnose bluetooth test_bt_conn` | test Bluetooth connection |
| `diagnose bluetooth tx <arg>` | ptm transmit |

## diagnose bypass-mode

| Syntax | Description |
|---|---|
| `diagnose bypass-mode status` | Get bypass ports status |
| `diagnose bypass-mode timeout` | Test bypass timeout |
| `diagnose bypass-mode timeout disable` | disable timeout signal input |
| `diagnose bypass-mode timeout enable` | enable timeout signal input |

## diagnose casb

| Syntax | Description |
|---|---|
| `diagnose casb build` | Test to build the CASB database. |
| `diagnose casb show` | Show CASB database. |
| `diagnose casb show app-attributes` | Show built-in CASB application attributes by name. |
| `diagnose casb show app-details` | Show built-in CASB application details by name. |
| `diagnose casb show app-domains` | Show built-in CASB application domains by name. |
| `diagnose casb show applications` | Show all built-in CASB application details. |
| `diagnose casb show apps` | Show built-in CASB application list. |
| `diagnose casb show domains` | Show all built-in CASB domains. |
| `diagnose casb verify` | Verify databases. |

## diagnose central-mgmt

| Syntax | Description |
|---|---|
| `diagnose central-mgmt script-history` | Script execution history. |
| `diagnose central-mgmt script-history clear` | Clear script execution history. |
| `diagnose central-mgmt script-history del <id>` | Delete one script execution record. |
| `diagnose central-mgmt script-history list` | List script execution history. |
| `diagnose central-mgmt script-history test` | Generate sample script execution records. |

## diagnose cid

| Syntax | Description |
|---|---|
| `diagnose cid debug` | Control debug log for cid. |
| `diagnose cid debug filter` | Show the filter for this console. |
| `diagnose cid debug filter clear` | Clear the filter. |
| `diagnose cid debug filter clear mac` | Clear the MAC filter. |
| `diagnose cid debug filter mac` | Source or destination MAC address to match. |
| `diagnose cid debug start` | Start logging cid debug on this console. |
| `diagnose cid debug stop` | Stop logging cid debug on this console. |
| `diagnose cid restart` | Restart cid. |
| `diagnose cid scan` | Scan something |
| `diagnose cid scan csf <interface> <ip4-address> <serial-number>` | Scan Fortinet serial number (SN) as if it came from CSF |
| `diagnose cid scan ethernet <hex-encoded-ethernet-packet>` | Scan a hex-encoded ethernet packet |
| `diagnose cid scan lldp <mac> <ipv4-address> <system-name> <system-description> <model>` | Scan LLDP |
| `diagnose cid stats` | Device Identification statistics. |
| `diagnose cid stats config` | Device Identification statistics for the configuration handling. |
| `diagnose cid stats crash` | Device Identification statistics for the crash log. |
| `diagnose cid stats debug` | Device Identification statistics for the debug log. |
| `diagnose cid stats manager` | Device Identification statistics for the manager. |
| `diagnose cid stats scan` | Device Identification statistics for the traffic scanner. |
| `diagnose cid stats trap` | Device Identification statistics for the SNMP trap generator. |
| `diagnose cid stats unpack` | Device Identification statistics for the signature unpacker. |

## diagnose clearpass

| Syntax | Description |
|---|---|
| `diagnose clearpass delete <IP>` | Delete ClearPass database by IP address. |
| `diagnose clearpass flush` | Delete ClearPass database. |
| `diagnose clearpass list` | List ClearPass database. |
| `diagnose clearpass list address <IP>` | List by IP address. |
| `diagnose clearpass list spt <spt-value>` | List by SPT value. |
| `diagnose clearpass list summary` | List summary of the ClearPass database. |

## diagnose cp

| Syntax | Description |
|---|---|
| `diagnose cp cp8` | Co-processor version 8. |
| `diagnose cp cp8 register <dev_id>` | Show CP8 registers. |
| `diagnose cp cp8 stats <dev_id>` | Show CP8 stats. |
| `diagnose cp cp9kxp` | Crypto Processor version 9(KXP) |
| `diagnose cp cp9kxp prng_reseed` | Test CP9 PRNG reseed |
| `diagnose cp cp9kxp prng_test <round> <buf_cnt> <buf_size> <dump>` | Test CP9 PRNG |
| `diagnose cp cp9kxp register <dev_id>` | Show CP9-KXP registers |
| `diagnose cp cp9kxp stats <dev_id>` | Show CP9-KXP statistics |
| `diagnose cp cp9kxp trng_test <chip_id> <buf_size> <dump>` | Test CP9 TRNG |
| `diagnose cp cp9vpn` | Crypto Processor version 9(VPN) |
| `diagnose cp cp9vpn register <dev_id>` | Show CP9-VPN registers |
| `diagnose cp cp9vpn ssl-stats <dev_id>` | Show CP9 sslvpn acceleration stats. |
| `diagnose cp soc4` | Co-processor version soc4. |
| `diagnose cp soc4 pkce-stats <dev_id>` | Show SOC4 pkce stats. |
| `diagnose cp soc4 register <dev_id> <block_id>` | Show SOC4 vpn registers. |
| `diagnose cp soc4 ssl-stats` | Show SOC4 vpn ssl stats. |
| `diagnose cp soc4 trng-file-dump <run> <buf_size>` | Test SOC4 TRNG file dump |
| `diagnose cp soc4 trng-read <run> <record_size>` | Test SOC4 TRNG entropy read |
| `diagnose cp soc4 trng-test <chip_id> <buf_size> <dump>` | Test SOC4 TRNG |
| `diagnose cp soc4 vpn-stats <dev_id>` | Show SOC4 vpn ipsec stats. |

## diagnose debug

| Syntax | Description |
|---|---|
| `diagnose debug admin` | Admin user. |
| `diagnose debug admin error-log` | Last failed admin user login details. |
| `diagnose debug application` | application |
| `diagnose debug application acid <Integer>` | Cisco Application Centric Infrastructure (Direct Connection) daemon |
| `diagnose debug application alarmd <Integer>` | Alarmd daemon. |
| `diagnose debug application alertmail <Integer>` | Alert mail daemon. |
| `diagnose debug application alicloud-ha <Integer>` | AliCloud HA controller |
| `diagnose debug application authd <Integer> <xxx.xxx.xxx.xxx>` | Auth daemon. |
| `diagnose debug application autod <Integer>` | Automation daemon. |
| `diagnose debug application awsd <Integer>` | Amazon Web Services (AWS) daemon. |
| `diagnose debug application azd <Integer>` | Microsoft Azure daemon. |
| `diagnose debug application azd-ha <Integer>` | Microsoft Azure daemon. |
| `diagnose debug application bfdd <Integer>` | BFD daemon. |
| `diagnose debug application ble <Integer>` | ble daemon |
| `diagnose debug application cbl <Integer>` | Certificate Blocklist Database Builder daemon. |
| `diagnose debug application cfgproxyd <Integer>` | Config proxy daemon. |
| `diagnose debug application cfmd <Integer>` | 802.1ag Connectivity Fault Management daemon. |
| `diagnose debug application clearpass <Integer>` | ClearPass daemon. |
| `diagnose debug application cloudapid <Integer>` | Cloud service communication daemon. |
| `diagnose debug application cloudinitd <Integer>` | cloudinitd daemon. |
| `diagnose debug application cmp <Integer>` | CMPv2. |
| `diagnose debug application crl-update <Integer>` | CRL update in forticron daemon. |
| `diagnose debug application csfd <Integer> <serial <serialnum>\|ip <ip>\|direction <up\|down>> <serial` | Security Fabric daemon. |
| `diagnose debug application cu_acd <Integer>` | caputp AC daemon |
| `diagnose debug application cw_acd <Integer>` | Capwap AC daemon. |
| `diagnose debug application cw_acd_wlev <Integer>` | CAPWAP AC daemon wireless event notification. |
| `diagnose debug application cw_acd_wpad <Integer>` | CAPWAP AC and WPA daemon (wpad). |
| `diagnose debug application cw_wtpd <Integer>` | Capwap WTP daemon. |
| `diagnose debug application cwmpd <Integer>` | CWMP TR-069 daemon. |
| `diagnose debug application ddnscd <Integer>` | DDNS client daemon. |
| `diagnose debug application dhcp6c <Integer>` | DHCPv6 client. |
| `diagnose debug application dhcp6s <Integer>` | Type DHCPv6 server.                                    string |
| `diagnose debug application dhcpc <Integer>` | DHCP client module. |
| `diagnose debug application dhcprelay <Integer>` | DHCP relay daemon. |
| `diagnose debug application dhcps <Integer>` | DHCP server. |
| `diagnose debug application dnp <Integer>` | DNP proxy daemon. |
| `diagnose debug application dnsproxy <Integer>` | DNS proxy module. |
| `diagnose debug application eap_proxy <Integer>` | EAP proxy daemon. |
| `diagnose debug application eap_supp <Integer>` | EAP supplicant daemon. |
| `diagnose debug application est <Integer>` | Enrollment over Secure Transport |
| `diagnose debug application evpnd <Integer>` | EVPN daemon. |
| `diagnose debug application fcld <Integer>` | Type Fclicense daemon.                                  string |
| `diagnose debug application fcnacd <Integer>` | FortiClient NAC daemon. |
| `diagnose debug application fds_notify <Integer>` | Update notification daemon. |
| `diagnose debug application fgd_alert <Integer>` | FortiGuard alert message. |
| `diagnose debug application fgtlogd <Integer>` | fgtlogd daemon. |
| `diagnose debug application flcfgd <Integer>` | fortilink configuration daemon |
| `diagnose debug application fltund <Integer>` | FortiLink tunnel daemon. |
| `diagnose debug application fnbamd <Integer>` | FortiGate non-blocking auth daemon. |
| `diagnose debug application foauthd <Integer>` | FortiguardOverride auth daemon. |
| `diagnose debug application forticldd <Integer>` | FortiCloud daemon. |
| `diagnose debug application fortilinkd <Integer>` | Type fortilink daemon                                   string |
| `diagnose debug application fortimq <Integer>` | Fortimq daemon. |
| `diagnose debug application fsd <Integer>` | Forti-start daemon. |
| `diagnose debug application fsso_ldap <Integer>` | FSSO LDAP daemon. |
| `diagnose debug application fsvrd <Integer>` | FortiService daemon. |
| `diagnose debug application ftm-push <Integer>` | FTM-Push daemon. |
| `diagnose debug application gcpd <Integer>` | Google Cloud Platform daemon. |
| `diagnose debug application hamonitord <Integer>` | HA monitor module. |
| `diagnose debug application harelay <Integer>` | HA relay module. |
| `diagnose debug application hasync <Integer>` | HA synchronization module. |
| `diagnose debug application hatalk <Integer>` | HA protocol module. |
| `diagnose debug application hsmtestd <Integer>` | HSM test daemon. |
| `diagnose debug application http_authd <Integer>` | HTTP Authentication daemon. |
| `diagnose debug application httpsd <Integer>` | HTTPS daemon. |
| `diagnose debug application ibmd <Integer>` | IBM Cloud Infrastructure daemon. |
| `diagnose debug application icond <Integer>` | Industrial Connectivity daemon. |
| `diagnose debug application ike <Integer>` | IKE daemon. |
| `diagnose debug application ikecrypt <Integer>` | Multi-process IKE crypto daemon. |
| `diagnose debug application imap <Integer>` | IMAP proxy. |
| `diagnose debug application init <Integer>` | System init process. |
| `diagnose debug application iotd <Integer>` | IoT device info daemon. |
| `diagnose debug application ipamd <Integer>` | IP Address Management daemon. |
| `diagnose debug application ipamsd <Integer>` | IPAM server daemon. |
| `diagnose debug application ipmc <Integer>` | Ipmc sensor daemon. |
| `diagnose debug application ipsengine <Integer>` | IPS sensor. |
| `diagnose debug application ipsufd <Integer>` | IPS URL filter resolver daemon. |
| `diagnose debug application kmiglogd <Integer>` | Kernel Log daemon. |
| `diagnose debug application kmipd <Integer>` | KMIP daemon |
| `diagnose debug application kubed <Integer>` | Kubernetes daemon. |
| `diagnose debug application l2tp <Integer>` | L2TP daemon. |
| `diagnose debug application l2tpcd <Integer>` | L2tpcd daemon. |
| `diagnose debug application link-monitor <Integer>` | Link monitor daemon. |
| `diagnose debug application link-monitor-passive <Integer>` | Link monitor daemon passive mode. |
| `diagnose debug application locallogd <Integer>` | locallogd daemon. |
| `diagnose debug application lted <Integer>` | USB LTE daemon. |
| `diagnose debug application miglogd <Integer>` | Log daemon. |
| `diagnose debug application mqttd <Integer>` | MQ Telemetry Transport daemon. |
| `diagnose debug application mrd <Integer>` | Mobile router daemon. |
| `diagnose debug application netxd <Integer>` | NetX REST API daemon. |
| `diagnose debug application nntp <Integer>` | NNTP proxy. |
| `diagnose debug application nodejs <Integer>` | Node.js daemon. |
| `diagnose debug application npd <Integer>` | NP7 daemon. |
| `diagnose debug application nr5gd <Integer>` | USB 5G daemon. |
| `diagnose debug application ntnxd <Integer>` | Nutanix Prism Central daemon. |
| `diagnose debug application oaas_agent <Integer>` | OaaS agent daemon. |
| `diagnose debug application ocid <Integer>` | Oracle Cloud Infrastructure (OCI) daemon |
| `diagnose debug application openstackd <Integer>` | OpenStack SDN connector daemon. |
| `diagnose debug application ovrd <Integer>` | Override daemon. |
| `diagnose debug application pcpd <Integer>` | PCP server daemon. |
| `diagnose debug application pop3 <Integer>` | POP3 proxy. |
| `diagnose debug application ppp <Integer>` | PPP daemon. |
| `diagnose debug application pptp <Integer>` | PPTP daemon. |
| `diagnose debug application pptpc <Integer>` | PPTP client. |
| `diagnose debug application proxy <Integer>` | Proxy. |
| `diagnose debug application ptpd <Integer>` | Precision Time Protocol daemon. |
| `diagnose debug application quarantine <Integer>` | Quarantine daemon. |
| `diagnose debug application radius-das <Integer>` | RADIUS DAS daemon. |
| `diagnose debug application radiusd <Integer>` | RADIUS daemon. |
| `diagnose debug application radvd <Integer>` | Router adv daemon. |
| `diagnose debug application route-tag <Integer>` | route-tag daemon. |
| `diagnose debug application rpkid <Integer>` | RPKI daemon. |
| `diagnose debug application sapd <Integer>` | SAP Control daemon. |
| `diagnose debug application sccp <Integer>` | SCCP ALG. |
| `diagnose debug application scep <Integer>` | SCEP |
| `diagnose debug application scimd <Integer>` | SCIM server daemon. |
| `diagnose debug application sdnvpnd <Integer>` | Type Public Cloud VPN daemon.                        string |
| `diagnose debug application sdwan <Integer>` | SD-WAN daemon. |
| `diagnose debug application sepmd <Integer>` | Symantec EPM daemon. |
| `diagnose debug application server-probe <Integer>` | Server probe daemon. |
| `diagnose debug application sflowd <Integer>` | sFlow protocol module. |
| `diagnose debug application sfupgraded <Integer>` | Security Fabric Upgrade daemon. |
| `diagnose debug application smbcd <Integer>` | SMB client daemon. |
| `diagnose debug application smtp <Integer>` | SMTP proxy. |
| `diagnose debug application snmpd <Integer>` | SNMP daemon. |
| `diagnose debug application spareblock <Integer>` | Set debug spare block count. |
| `diagnose debug application speedtestd <Integer>` | Speed test server daemon. |
| `diagnose debug application sshd <Integer>` | Sshd daemon. |
| `diagnose debug application sslvpn <Integer>` | Agentless VPN proxy daemon |
| `diagnose debug application syslogd <Integer>` | syslogd daemon. |
| `diagnose debug application update <Integer>` | Update daemon. |
| `diagnose debug application uploadd <Integer>` | Upload daemon. |
| `diagnose debug application vmtoolsd <Integer>` | vmtoolsd daemon. |
| `diagnose debug application vmwd <Integer>` | VMware vSphere daemon |
| `diagnose debug application vned <Integer>` | Virtual network enabler daemon. |
| `diagnose debug application vrrpd <Integer>` | VRRP daemon. |
| `diagnose debug application wabcs <Integer>` | Type WAN acceleration byte cache storage.            string |
| `diagnose debug application waocs <Integer>` | WAN acceleration object cache storage. |
| `diagnose debug application wccpd <Integer>` | WCCP daemon. |
| `diagnose debug application wf_monitor <Integer>` | WF monitor, parent of urlfilter daemon. |
| `diagnose debug application wiredap <Integer>` | Wired AP (802.1X port-based auth) daemon. |
| `diagnose debug application wpa-show-keys <Integer>` | Dump keys in wpad or wpas log. |
| `diagnose debug application wpad <Integer>` | Port access entity daemon. |
| `diagnose debug application wpad-crash-hexdump <Integer>` | Dump wpad crash in hexadecimal format. |
| `diagnose debug application wpas <Integer>` | wpa_supplicant daemon. |
| `diagnose debug application zebos <Integer>` | ZebOS |
| `diagnose debug application zebos-launcher <Integer>` | ZebOS launcher daemon. |
| `diagnose debug authd` | Authentication daemon. |
| `diagnose debug authd clear` | Clear internal data structures and keep alive sessions. |
| `diagnose debug authd fsso` | FSSO client module. |
| `diagnose debug authd fsso add-address <adgrp1+adgrp2+..*adgrpn> <xxx.xxx.xxx.xxx>` | Add FSAE dynamic addresses. |
| `diagnose debug authd fsso clear-logons` | Clear logon information. |
| `diagnose debug authd fsso del-address <adgrp1+adgrp2+..*adgrpn> <xxx.xxx.xxx.xxx>` | Delete FSAE dynamic addresses. |
| `diagnose debug authd fsso filter` | Filters used for list or clear logons. |
| `diagnose debug authd fsso filter clear` | Clear all filters. |
| `diagnose debug authd fsso filter group <name>` | Group name. |
| `diagnose debug authd fsso filter source <xxx.xxx.xxx.xxx>` | Source IP address. |
| `diagnose debug authd fsso filter user <name>` | User name. |
| `diagnose debug authd fsso flush-address-all` | Flush all of FSAE dynamic addresses. |
| `diagnose debug authd fsso list` | List current logons. |
| `diagnose debug authd fsso refresh-groups` | Refresh group mappings. |
| `diagnose debug authd fsso refresh-logons` | Resync logon database. |
| `diagnose debug authd fsso server-status` | Show FSSO agent connection status. |
| `diagnose debug authd fsso show-address` | Show FSAE dynamic addresses. |
| `diagnose debug authd fsso summary` | Summary of current logons. |
| `diagnose debug authd memory` | Show authd memory usage information. |
| `diagnose debug aws-vpce` | Print kernel aws vpce info. |
| `diagnose debug backtrace` | Generate backtrace with <type> |
| `diagnose debug black-box` | Black box. |
| `diagnose debug black-box get-key` | Get the base64 encoded encrypted black box key. |
| `diagnose debug black-box info` | Show black box info. |
| `diagnose debug black-box upload` | Upload a black box log. |
| `diagnose debug black-box upload breached-file` | Upload a breached file. |
| `diagnose debug black-box upload breached-file scp <path> <date>` | Upload a black box log using scp. |
| `diagnose debug black-box upload breached-file sftp <server> <user> <password> <path> <date>` | Upload a black box log to a SFTP server. |
| `diagnose debug black-box upload breached-file tftp <server> <path> <date>` | Upload a black box log to a TFTP server. |
| `diagnose debug black-box upload crash-log` | Upload a crash log. |
| `diagnose debug black-box upload crash-log scp <path> <date>` | Upload a black box log using scp. |
| `diagnose debug black-box upload crash-log sftp <server> <user> <password> <path> <date>` | Upload a black box log to a SFTP server. |
| `diagnose debug black-box upload crash-log tftp <server> <path> <date>` | Upload a black box log to a TFTP server. |
| `diagnose debug black-box upload sys-log` | Upload a system log. |
| `diagnose debug black-box upload sys-log scp <path> <date> <Enter>\|<hour>` | Upload a black box log using scp. |
| `diagnose debug black-box upload sys-log sftp <server> <user> <password> <path> <date>` | Upload a black box log to a SFTP server. |
| `diagnose debug black-box upload sys-log tftp <server> <path> <date> <Enter>\|<hour>` | Upload a black box log to a TFTP server. |
| `diagnose debug cli <Integer>` | Debug CLI. |
| `diagnose debug cloudinit` | Cloudinit info. |
| `diagnose debug cloudinit clear` | Clear cloudinit log info. |
| `diagnose debug cloudinit show` | Show cloudinit log info. |
| `diagnose debug cmdb-trace <Integer>` | Trace CLI. |
| `diagnose debug cmdb-walk <Integer>` | enable/disable cmdb-walk. |
| `diagnose debug comlog` | Config console log feature. |
| `diagnose debug comlog clear` | Clear log. |
| `diagnose debug comlog disable` | Disable logging. |
| `diagnose debug comlog enable` | Enable logging. |
| `diagnose debug comlog fw-version` | Get COMLOG firmware version. |
| `diagnose debug comlog info` | Get log information. |
| `diagnose debug config-error-log` | Configure error log info. |
| `diagnose debug config-error-log clear` | Clear config error log. |
| `diagnose debug config-error-log read` | Display config error on console. |
| `diagnose debug console` | console |
| `diagnose debug console no-user-log-msg` | Console does not show user log messages. |
| `diagnose debug console no-user-log-msg disable` | Disable console no user log message. |
| `diagnose debug console no-user-log-msg enable` | Enable console no user log message. |
| `diagnose debug console retry-log-msg` | Console does not drop user log messages. |
| `diagnose debug console retry-log-msg disable` | Disable console resend of user log message. |
| `diagnose debug console retry-log-msg enable` | Enable console resend of user log message. |
| `diagnose debug console send <AT command> <character> <integer>` | Send out MODEM AT command. |
| `diagnose debug console timestamp` | timestamp |
| `diagnose debug console timestamp disable` | Disable timestamp. |
| `diagnose debug console timestamp enable` | Enable timestamp. |
| `diagnose debug crashlog` | Crash log info. |
| `diagnose debug crashlog clear` | Clear crash log. |
| `diagnose debug crashlog get` | Get crashlog. |
| `diagnose debug crashlog history` | Show process crash history. |
| `diagnose debug crashlog interval <interval>` | Change crash log interval in seconds. |
| `diagnose debug disable` | Disable debug output. |
| `diagnose debug duration <Integer>` | Set duration of debug activities. |
| `diagnose debug enable` | Enable debug output. |
| `diagnose debug flow` | Trace packet flow in kernel. |
| `diagnose debug flow filter` | Trace packet with filter. |
| `diagnose debug flow filter addr <xxx.xxx.xxx.xxx>` | IP address. |
| `diagnose debug flow filter clear` | Clear filter. |
| `diagnose debug flow filter daddr <xxx.xxx.xxx.xxx>` | Destination IP address. |
| `diagnose debug flow filter dport <xxx>` | Destination port. |
| `diagnose debug flow filter negate` | Inverse filter. |
| `diagnose debug flow filter negate addr` | Inverse host IP. |
| `diagnose debug flow filter negate daddr` | Inverse dest IP. |
| `diagnose debug flow filter negate dport` | Inverse dest port. |
| `diagnose debug flow filter negate port` | Inverse port. |
| `diagnose debug flow filter negate proto` | Inverse protocol. |
| `diagnose debug flow filter negate saddr` | Inverse source IP. |
| `diagnose debug flow filter negate sport` | Inverse source port. |
| `diagnose debug flow filter negate vd` | Inverse virtual domain. |
| `diagnose debug flow filter port <xxx>` | port |
| `diagnose debug flow filter proto <xxx>` | Protocol number. |
| `diagnose debug flow filter saddr <xxx.xxx.xxx.xxx>` | Source IP address. |
| `diagnose debug flow filter sport <xxx>` | Source port. |
| `diagnose debug flow filter vd <xxx>` | Index of virtual domain. |
| `diagnose debug flow filter vd-name <...>` | Name of virtual domain. |
| `diagnose debug flow filter6` | Trace packet with IPv6 filter. |
| `diagnose debug flow filter6 addr <xxx:xxx::xxx:xxx>` | IPv6 address. |
| `diagnose debug flow filter6 clear` | Clear IPv6 filter. |
| `diagnose debug flow filter6 daddr <xxx:xxx::xxx:xxx>` | Destination IP address. |
| `diagnose debug flow filter6 dport <xxx>` | Destination port. |
| `diagnose debug flow filter6 negate` | Inverse IPv6 filter. |
| `diagnose debug flow filter6 negate addr` | Inverse host IP. |
| `diagnose debug flow filter6 negate daddr` | Inverse dest IP. |
| `diagnose debug flow filter6 negate dport` | Inverse dest port. |
| `diagnose debug flow filter6 negate port` | Inverse port. |
| `diagnose debug flow filter6 negate proto` | Inverse protocol. |
| `diagnose debug flow filter6 negate saddr` | Inverse source IP. |
| `diagnose debug flow filter6 negate sport` | Inverse source port. |
| `diagnose debug flow filter6 negate vd` | Inverse virtual domain. |
| `diagnose debug flow filter6 port <xxx>` | port |
| `diagnose debug flow filter6 proto <xxx>` | Protocol number. |
| `diagnose debug flow filter6 saddr <xxx:xxx::xxx:xxx>` | Source IP address. |
| `diagnose debug flow filter6 sport <xxx>` | Source port. |
| `diagnose debug flow filter6 vd <xxx>` | Index of virtual domain. |
| `diagnose debug flow filter6 vd-name <...>` | Name of virtual domain. |
| `diagnose debug flow show` | Enable/disable display of trace on console. |
| `diagnose debug flow show function-name` | Enable/disable display function name. |
| `diagnose debug flow show function-name disable` | Disable display of function name. |
| `diagnose debug flow show function-name enable` | Enable display of function name. |
| `diagnose debug flow show iprope` | Enable/disable trace iprope match. |
| `diagnose debug flow show iprope disable` | Disable trace iprope match. |
| `diagnose debug flow show iprope enable` | Enable trace iprope match. |
| `diagnose debug flow trace` | Start/stop trace. |
| `diagnose debug flow trace start <xxx>` | Start trace. |
| `diagnose debug flow trace start6 <xxx>` | Start IPv6 trace. |
| `diagnose debug flow trace stop` | Stop trace. |
| `diagnose debug flow trace stop6` | Stop IPv6 trace. |
| `diagnose debug fortilink-report` | Generate FortiLink debug report. |
| `diagnose debug fortilink-report all` | Generate FortiLink debug report for all switches. |
| `diagnose debug fortilink-report switch-group <switch-group>` | Generate FortiLink debug report for switch group. |
| `diagnose debug fortilink-report switch-id <switch-id>` | Generate FortiLink debug report for switch by specific switch ID. |
| `diagnose debug fsso-polling` | FSSO active directory poll module. |
| `diagnose debug fsso-polling client` | Show FSSO AD Server Clients. |
| `diagnose debug fsso-polling detail <id>` | Show FSSO AD Server Detail. |
| `diagnose debug fsso-polling group <id> <name>` | Show FSSO LDAP groups for AD users. |
| `diagnose debug fsso-polling refresh-user <id>` | Refresh FSSO AD Server users. |
| `diagnose debug fsso-polling set-log-source <id> <src>` | Source of event log. |
| `diagnose debug fsso-polling summary` | Show FSSO AD Server Summary. |
| `diagnose debug fsso-polling user <id>` | Show FSSO AD Server users. |
| `diagnose debug info` | Show active debug level settings. |
| `diagnose debug ipsengine` | ipsengine |
| `diagnose debug ipsengine valgrind` | Valgrind analysis. |
| `diagnose debug ipsengine valgrind disable` | Force daemon to restart. |
| `diagnose debug ipsengine valgrind enable` | Force daemon to restart. |
| `diagnose debug ipsengine valgrind log` | Valgrind logs. |
| `diagnose debug ipsengine valgrind log clear` | Clear logs. |
| `diagnose debug ipsengine valgrind log show` | Show logs. |
| `diagnose debug ipsengine valgrind memcheck` | Force daemon to restart. |
| `diagnose debug ipsengine valgrind memcheck_less` | Force daemon to restart. |
| `diagnose debug ipsengine valgrind status` | Show valgrind status. |
| `diagnose debug kernel` | kernel |
| `diagnose debug kernel ha <Integer>` | Debug kernel HA level. |
| `diagnose debug kernel level <Integer>` | Debug kernel level. |
| `diagnose debug kernel sysrq` | Magic SysRq. |
| `diagnose debug kernel sysrq command` | Magic SysRq command. |
| `diagnose debug kernel sysrq command crash` | Perform a system crash. |
| `diagnose debug kernel sysrq disable` | Disable magic SysRq. |
| `diagnose debug kernel sysrq enable` | Enable magic SysRq. |
| `diagnose debug kernel sysrq status` | Show the status of magic SysRq. |
| `diagnose debug macsec` | Configure static per-port MACsec options for debugging. |
| `diagnose debug macsec clear <port>` | Get MACsec options for a port |
| `diagnose debug macsec get <port>` | Get MACsec options for a port |
| `diagnose debug macsec set <port> <encrypt-key> <decrypt-key> <sci> <ingress-sci>` | Set MACsec options for a port |
| `diagnose debug nsxt` | NSX-T info. |
| `diagnose debug nsxt service-chain` | Show NSX-T service chain. |
| `diagnose debug nsxt setting` | Show NSX-T setting. |
| `diagnose debug pts` | Debug PTS. |
| `diagnose debug pts add` | Add customer VDom list when login account exceeds limit. |
| `diagnose debug rating <refresh-rate>` | Display rating info. |
| `diagnose debug report` | Report for tech support. |
| `diagnose debug report reset` | Reset debug report. |
| `diagnose debug reset` | Reset all debug level to default. |
| `diagnose debug sdnc` | sdnc |
| `diagnose debug sdnc valgrind` | Valgrind analysis. |
| `diagnose debug sdnc valgrind disable` | Force daemon to restart. |
| `diagnose debug sdnc valgrind enable` | Force daemon to restart. |
| `diagnose debug sdnc valgrind log` | Valgrind logs. |
| `diagnose debug sdnc valgrind log clear` | Clear logs. |
| `diagnose debug sdnc valgrind log show` | Show logs. |
| `diagnose debug sdnc valgrind memcheck` | Force daemon to restart. |
| `diagnose debug sdnc valgrind memcheck_less` | Force daemon to restart. |
| `diagnose debug sdnc valgrind status` | Show valgrind status. |
| `diagnose debug SMC-DATE` | Show SMC build date |
| `diagnose debug SMC-LAN-interface` | enable or disable SMC LAN interface |
| `diagnose debug SMC-LAN-interface disable` | Disable SMC LAN interface |
| `diagnose debug SMC-LAN-interface enable` | Enable SMC LAN interface |
| `diagnose debug SMC-LAN-interface link` | Check SMC LAN link status |
| `diagnose debug sql-log-error` | SQL log database error info |
| `diagnose debug sql-log-error clear` | clear sql log database error log |
| `diagnose debug sql-log-error read` | display sql log database error on console |
| `diagnose debug sql-log-error status` | show sql log database error status |
| `diagnose debug traffic` | Traffic statistic data |
| `diagnose debug traffic clear <String>` | Clear old saved traffic counter. |
| `diagnose debug traffic dump-debug` | Dump debug info for interface traffic history. |
| `diagnose debug traffic error` | Show error counter of interface bandwidth. |
| `diagnose debug traffic history <String> <Integer>` | Dump interface traffic history data. |
| `diagnose debug traffic interface` | List traffic monitor interface. |
| `diagnose debug traffic peek <String> <Integer>` | Display interface traffic real-time data. |
| `diagnose debug urlfilter` | urlfilter |
| `diagnose debug urlfilter src-addr <IP address>` | Enable debug messages for selected source IP address. |
| `diagnose debug urlfilter test-url <url>` | Find the result returned from the URL filter cache for a URL. |
| `diagnose debug urlfilter valgrind` | Valgrind analysis. |
| `diagnose debug urlfilter valgrind disable` | Force daemon to restart. |
| `diagnose debug urlfilter valgrind enable` | Force daemon to restart. |
| `diagnose debug urlfilter valgrind log` | Valgrind logs. |
| `diagnose debug urlfilter valgrind log clear` | Clear logs. |
| `diagnose debug urlfilter valgrind log show` | Show logs. |
| `diagnose debug urlfilter valgrind memcheck` | Force daemon to restart. |
| `diagnose debug urlfilter valgrind memcheck_less` | Force daemon to restart. |
| `diagnose debug urlfilter valgrind status` | Show valgrind status. |
| `diagnose debug user` | Local/admin user name |
| `diagnose debug user hash <String>` | Display hashed user name. |
| `diagnose debug user list` | List local/admin user name. |
| `diagnose debug vm-print-license` | Print license info |
| `diagnose debug vpce` | Print kernel vpce info. |

## diagnose disktest

| Syntax | Description |
|---|---|
| `diagnose disktest block` | Block size of each read/write operation. |
| `diagnose disktest block 1` | 1M |
| `diagnose disktest block 16` | 16M |
| `diagnose disktest block 256` | 256M |
| `diagnose disktest block 4` | 4M |
| `diagnose disktest block 64` | 64M |
| `diagnose disktest device` | Device to test. |
| `diagnose disktest run <Integer>` | Run test with specified cycles (default = no limit). |
| `diagnose disktest size <Integer>` | Test size limit for each cycle (default = no limit). |
| `diagnose disktest time <Integer>` | Test time limit for each cycle (default = no limit). |

## diagnose dpdk

| Syntax | Description |
|---|---|
| `diagnose dpdk config` | DPDK config. |
| `diagnose dpdk config show` | Show DPDK configs. |
| `diagnose dpdk log clear` | Clear DPDK system logs - please select which log to clear. |
| `diagnose dpdk log clear early-init` | Clear DPDK early init logs. |
| `diagnose dpdk log show` | Show DPDK system logs - please select which log to show. |
| `diagnose dpdk log show early-init` | DPDK early init logs. |
| `diagnose dpdk performance` | DPDK performance status, e.g. CPU usage. |
| `diagnose dpdk performance show` | Show DPDK performance status. |
| `diagnose dpdk statistics clear` | Clear all DPDK statistics. |
| `diagnose dpdk statistics clear all` | Clear all DPDK statistics. |
| `diagnose dpdk statistics show` | Show DPDK statistics - please select which stats to show. |
| `diagnose dpdk statistics show engine` | Show per-engine DPDK statistics. |
| `diagnose dpdk statistics show ipsec` | Show IPSec SA table and SPI session table statistics. |
| `diagnose dpdk statistics show memory` | Show DPDK hugepage memory statistics. |
| `diagnose dpdk statistics show port` | Show per-port DPDK statistics. |
| `diagnose dpdk statistics show vnp` | Show per-VNP engine DPDK statistics. |
| `diagnose dpdk version` | DPDK version. |
| `diagnose dpdk version show` | Show DPDK version. |

## diagnose dsl

| Syntax | Description |
|---|---|
| `diagnose dsl led <arg>` | Test xDSL LED |
| `diagnose dsl log` | DSL related logs. |
| `diagnose dsl log clear` | Clear DSL related logs. |
| `diagnose dsl log display` | Dump DSL related logs. |
| `diagnose dsl reset <arg>` | reset dsl |
| `diagnose dsl restart` | Restart DSL service. |
| `diagnose dsl show <arg>` | Show DSL module info. |
| `diagnose dsl show dsl-info` | Show basic xDSL information. |
| `diagnose dsl show firm-info` | Show DSL module firmware version. |
| `diagnose dsl show traffic-stats` | Show DSL traffic statistics. |

## diagnose emailfilter

| Syntax | Description |
|---|---|
| `diagnose emailfilter bword` | Spam banned word match filter. |
| `diagnose emailfilter bword matchfilter <filter string>` | Filtered list display. |
| `diagnose emailfilter fortishield` | FortiGuard |
| `diagnose emailfilter fortishield servers <refresh-rate>` | FortiGuard-AntiSpam server status. |
| `diagnose emailfilter fortishield statistics` | FortiGuard-AntiSpam cache and daemon statistics. |
| `diagnose emailfilter fortishield statistics flush` | Flush cache and daemon statistics. |
| `diagnose emailfilter fortishield statistics list` | Display server status, cache and daemon statistics. |

## diagnose endpoint

| Syntax | Description |
|---|---|
| `diagnose endpoint avatar` | FortiClient avatar. |
| `diagnose endpoint avatar allow-nodisk [enable\|disable]` | Allow no disk for avatar |
| `diagnose endpoint avatar cleanup` | Purge all inactive avatars |
| `diagnose endpoint avatar find` | Find avatar location |
| `diagnose endpoint avatar find fingerprint <fingerprint>` | Find avatar by fingerprint |
| `diagnose endpoint avatar find uid <ftcl-uid> <user-name> <domain>` | Find avatar by uid/user/domain |
| `diagnose endpoint avatar list` | Display avatars |
| `diagnose endpoint avatar list active <number>` | Display active avatars |
| `diagnose endpoint avatar list all <number>` | Display all avatars |
| `diagnose endpoint avatar list inactive <number>` | Display inactive avatars |
| `diagnose endpoint avatar purge-all` | Purge ALL avatars |
| `diagnose endpoint debug-zone` | Debug Zone. |
| `diagnose endpoint debug-zone background-debug <val>` | Background Debugs. |
| `diagnose endpoint debug-zone dump` | Dump all debug zone info. |
| `diagnose endpoint debug-zone set-lls-quota <quota>` | Set send quota for each socket |
| `diagnose endpoint ec-shm` | Endpoint record. |
| `diagnose endpoint ec-shm delete <ipv4-address>` | Delete endpoint records. |
| `diagnose endpoint ec-shm find-by-uid <ftct-uid> <emssn> <ems-tenant-id>` | Display record by Client UID. |
| `diagnose endpoint ec-shm list <ipv4-address> <mac-address> <emssn> <ems-tenant-id>` | Display all records for one EMS. |
| `diagnose endpoint ec-shm summary` | List summary of endpoint records. |
| `diagnose endpoint ec-shm update-by-json <uid> <ems-sn> <ems-tenant-id> <json>` | Add endpoint record by JSON. |
| `diagnose endpoint ec-shm update-tags-by-json <uid> <ems-sn> <ems-tenant-id> <json>` | Add endpoint tags by JSON. |
| `diagnose endpoint ec-shm update-vpn-by-json <json>` | Add dummy vpn tunnels by JSON. |
| `diagnose endpoint fctems` | FortiClient EMS. |
| `diagnose endpoint fctems api-status` | Tools to diagnose EMS API status. |
| `diagnose endpoint fctems api-status clear <fctems>` | Clear EMS API status. |
| `diagnose endpoint fctems cloud-server <type>` | cloud server type. |
| `diagnose endpoint fctems custom <ems-id> <entry-point> <method> <data-param-type> <data>` | Custom API. |
| `diagnose endpoint fctems ec-shm-dump <fctems>` | Dump endpoint record shm. |
| `diagnose endpoint fctems get-pub-addr <fctems>` | Get FortiClient EMS public address. |
| `diagnose endpoint fctems info` | Get info from FortiClient EMS calls. |
| `diagnose endpoint fctems info pause` | Pause getting info. |
| `diagnose endpoint fctems info pre-master-key [enable\|disable]` | Pre-master Key. |
| `diagnose endpoint fctems info repeat` | Get/Set repetitions for each infotype. |
| `diagnose endpoint fctems info repeat data-in <num>` | data in. |
| `diagnose endpoint fctems info repeat data-out <num>` | data out. |
| `diagnose endpoint fctems info repeat header-in <num>` | header in. |
| `diagnose endpoint fctems info repeat header-out <num>` | header out. |
| `diagnose endpoint fctems info repeat ssl-data-in <num>` | SSL data in. |
| `diagnose endpoint fctems info repeat ssl-data-out <num>` | SSL data out. |
| `diagnose endpoint fctems info repeat textinfo <num>` | text info. |
| `diagnose endpoint fctems info reset` | Reset fctems info. |
| `diagnose endpoint fctems info resume` | Resume/Start getting info. |
| `diagnose endpoint fctems queue-complete-calls <call>[,<call>[,...]]` | Add complete (un)quarantine call(s) to FCEMSD queue. |
| `diagnose endpoint fctems test-authorization <fctems>` | Authorization test for FortiClient EMS. |
| `diagnose endpoint fctems test-connectivity <fctems>` | Connectivity test for FortiClient EMS. |
| `diagnose endpoint fctems wss-cert-skip-check [yes\|no]` | Skip WebSocketSecure server certificate check. |
| `diagnose endpoint filter` | Debug filter for fcnacd. |
| `diagnose endpoint filter avatar-fingerprint <avatar-fingerprint>` | Avatar fingerprint to filter by. |
| `diagnose endpoint filter clear` | Erase the current filter. |
| `diagnose endpoint filter ems-sn <ems-sn>` | FortiClient EMS serial-number to filter by. |
| `diagnose endpoint filter list` | Display the current filter. |
| `diagnose endpoint filter record-debug-log [enable/disable]` | Record debug log. |
| `diagnose endpoint filter show-large-data [yes/no]` | Show large data. |
| `diagnose endpoint lls-comm` | Long-Lived Socket Communication. |
| `diagnose endpoint lls-comm connect` | Connect. |
| `diagnose endpoint lls-comm disconnect` | Disconnect. |
| `diagnose endpoint lls-comm recv <repeat>` | Receive Messages. |
| `diagnose endpoint lls-comm send` | Send Message. |
| `diagnose endpoint lls-comm send echo` | Echo long-lived socket channel |
| `diagnose endpoint lls-comm send echo echo <msg>` | Echo |
| `diagnose endpoint lls-comm send general` | General long-lived socket channel |
| `diagnose endpoint lls-comm send general get-index` | Get Long-lived socket channel index. |
| `diagnose endpoint lls-comm send general register <channel-mask>` | Register to Long-lived Socket channel(s) |
| `diagnose endpoint lls-comm send general unregister <channel-mask>` | Unregister from Long-lived Socket channel(s) |
| `diagnose endpoint lls-comm send jwt <uid> <ems-sn> <ems-tenant-id> <token>` | JWT long-lived socket channel |
| `diagnose endpoint lls-comm send ping` | Ping long-lived socket channel |
| `diagnose endpoint lls-comm send ping set-interval <interval>` | Set interval |
| `diagnose endpoint lls-comm send ztna` | ZTNA long-lived socket channel |
| `diagnose endpoint lls-comm send ztna find-ip-vdom <ip> <vdom>` | Find by IP and VDOM |
| `diagnose endpoint lls-comm send ztna find-uid <ftct-uid> <emssn> <ems-tenant-id>` | Find by FortiClient UID and EMS SN |
| `diagnose endpoint lls-comm send ztna message-format <index>` | Select if wad header is sent |
| `diagnose endpoint lls-comm send ztna subscribe-all <mask>` | Subscribe to all FortiClients on selected LLS bits |
| `diagnose endpoint lls-comm send ztna unsubscribe-all` | Unsubscribe to all FortiClients on issuing LLS |
| `diagnose endpoint lls-comm send ztna unsubscribe-uid <ftct-uid> <emssn> <ems-tenant-id>` | Unsubscribe from FortiClient UID |
| `diagnose endpoint lls-comm status` | Status. |
| `diagnose endpoint tags` | Tags. |
| `diagnose endpoint tags remove-by-id <EMS-ID>` | Remove Dynamic address tags by EMS ID. |
| `diagnose endpoint tags remove-by-name <TAG-Name> <EMS-ID>` | Remove specific tag by EMS ID and name. |
| `diagnose endpoint tags remove-by-name-legacy <TAG-Name> <SN>` | Remove specific tag by Serial Number and name (LEGACY). |
| `diagnose endpoint tags remove-by-sn <SN>` | Remove Dynamic address tags by Serial Number (LEGACY). |
| `diagnose endpoint tags test-common-tag-update <TAG-INFO-JSON>` | Test update tags for FortiClient EMS |

## diagnose ethernet-oam

| Syntax | Description |
|---|---|
| `diagnose ethernet-oam cfmpeer` | cfmpeer |

## diagnose extender

| Syntax | Description |
|---|---|
| `diagnose extender atcmd <at-command> <mark> <sn> [1\|2]` | AT Command. |
| `diagnose extender cmd <Integer> <sn> [1\|2]` | Generic AT command. |
| `diagnose extender modem-list` | List of supported modems for FortiExtender. |

## diagnose fdsm

| Syntax | Description |
|---|---|
| `diagnose fdsm account-info` | FortiCloud account information. |
| `diagnose fdsm central-mgmt-status` | Central management registration status. |
| `diagnose fdsm cfg-download <type> <revision>` | Download configuration. |
| `diagnose fdsm cfg-list <type>` | Download configuration list. |
| `diagnose fdsm cfg-upload <comments>` | Upload configuration. |
| `diagnose fdsm contract-controller-update` | Update contract controller. |
| `diagnose fdsm fap-fsw-fext-contract-download <serial1*serial2*...> <cache>` | FAP/FSW/FEX contract information. |
| `diagnose fdsm fc-installer-download <id>` | Download FortiClient installer. |
| `diagnose fdsm fds-update` | Perform FortiGuard update. |
| `diagnose fdsm fmg-auto-discovery-status` | FortiManager auto-discovery status. |
| `diagnose fdsm fortiap-download <id>` | Download FortiAP image. |
| `diagnose fdsm forticlient-net-info` | FortiClient net information. |
| `diagnose fdsm forticlient-update` | FortiClient update. |
| `diagnose fdsm fortiex-download <id>` | Download FortiExtender image. |
| `diagnose fdsm fortisw-download <id>` | Download FortiSwitch image. |
| `diagnose fdsm fortisw-latest-ver <model> <version>` | Get most recent FortiSwitch build information. |
| `diagnose fdsm fortitlm-download <id>` | Download FortiTelemetry image. |
| `diagnose fdsm fortitlm-latest-ver <model> <version>` | Get most recent FortiTelemetry build information. |
| `diagnose fdsm ftk-activiate` | FortiToken activation. |
| `diagnose fdsm image-download <id>` | Download image. |
| `diagnose fdsm image-list` | Download image list. |
| `diagnose fdsm image-upgrade-matrix` | Download image upgrade matrix. |
| `diagnose fdsm log-controller-update` | Perform log update. |
| `diagnose fdsm message-update` | Perform message update. |
| `diagnose fdsm modem-list` | MODEM list. |
| `diagnose fdsm report-download <oid>` | Download report. |
| `diagnose fdsm report-list <vdom>` | Download report list. |
| `diagnose fdsm sslvpn-man-upgrade-package-download <id>` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |
| `diagnose fdsm sslvpn-package-download <id>` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |

## diagnose ffdb-fqdn

| Syntax | Description |
|---|---|
| `diagnose ffdb-fqdn group-get <BuiltIn FQDN-name>` | Get built-in group name based on given FQDN name. |
| `diagnose ffdb-fqdn group-list <BuiltIn-group-name>` | List all built-in Internet service database (FFDB) FQDN Groups |
| `diagnose ffdb-fqdn icon-get <FQDN-group-name>` | Get ICON ID based on given FQDN group name. |

## diagnose firewall

| Syntax | Description |
|---|---|
| `diagnose firewall acl` | ACL |
| `diagnose firewall acl clearcounter <xx>` | Clear ACL packet counter. |
| `diagnose firewall acl clearcounter6 <xx>` | Clear ACL6 packet counter. |
| `diagnose firewall acl counter <xx>` | Show number of packets dropped by ACL. |
| `diagnose firewall addrgrp` | IPv4 address group |
| `diagnose firewall addrgrp list-member <name>` | List dynamic tag group member |
| `diagnose firewall addrgrp6` | IPv6 address group |
| `diagnose firewall addrgrp6 list-member <name>` | List dynamic tag group member |
| `diagnose firewall auth` | Authenticated users. |
| `diagnose firewall auth clear` | Clear authenticated IPv4 users. |
| `diagnose firewall auth filter` | Filters used to list entries. |
| `diagnose firewall auth filter clear` | Clear all filters. |
| `diagnose firewall auth filter group <name>` | Group name. |
| `diagnose firewall auth filter mac <xx:xx:xx:xx:xx:xx>` | MAC address. |
| `diagnose firewall auth filter method <method>` | method |
| `diagnose firewall auth filter policy <xxx>` | Policy ID. |
| `diagnose firewall auth filter source <xxx.xxx.xxx.xxx>` | IPv4 source address. |
| `diagnose firewall auth filter source6 <xxxx::xxxx>` | IPv6 source address. |
| `diagnose firewall auth filter user <name>` | User name. |
| `diagnose firewall auth ipv6` | Authenticated IPv6 users. |
| `diagnose firewall auth ipv6 clear` | Clear authenticated IPv6 users. |
| `diagnose firewall auth ipv6 list` | List authenticated IPv6 users. |
| `diagnose firewall auth list` | List authenticated IPv4 users. |
| `diagnose firewall auth mac` | Authenticated MAC users. |
| `diagnose firewall auth mac clear` | Clear authenticated MAC users. |
| `diagnose firewall auth mac list` | List authenticated MAC users. |
| `diagnose firewall blocking` | Blocking information. |
| `diagnose firewall blocking list <xxx.xxx.xxx.xxx>` | List information. |
| `diagnose firewall dns-xlate` | DNS translation. |
| `diagnose firewall dns-xlate mapping` | DNS translation mapping. |
| `diagnose firewall dns-xlate mapping list` | List dynamic DNS mapping. |
| `diagnose firewall dns-xlate pool` | DNS translation pool. |
| `diagnose firewall dns-xlate pool list` | List DNS translation pool. |
| `diagnose firewall dynamic` | Show dynamic addresses. |
| `diagnose firewall dynamic address <name>` | Get summary of one or all dynamic addresses. |
| `diagnose firewall dynamic list <name>` | Get list of one or all dynamic addresses. |
| `diagnose firewall dynamic test-common-tag-update <TAG-INFO-JSON>` | Test update tags API for dynamic addresses. |
| `diagnose firewall dynamic6` | Show IPv6 dynamic addresses. |
| `diagnose firewall dynamic6 address <name>` | Get summary of IPv6 dynamic addresses. |
| `diagnose firewall dynamic6 list <name>` | List all IPv6 dynamic addresses. |
| `diagnose firewall fqdn` | fqdn |
| `diagnose firewall fqdn get-ip <name>` | Get and display one IP FQDN address. |
| `diagnose firewall fqdn get-mac <name>` | Get and display one MAC FQDN address. |
| `diagnose firewall fqdn getinfo-ip <name>` | Get info of IP FQDN address |
| `diagnose firewall fqdn getinfo-mac <name>` | Get info of MAC FQDN address |
| `diagnose firewall fqdn list-all` | List FQDN. |
| `diagnose firewall fqdn list-ip` | List IP FQDN. |
| `diagnose firewall fqdn list-mac` | List MAC FQDN. |
| `diagnose firewall fqdn6` | IPv6 FQDN. |
| `diagnose firewall fqdn6 list` | List all IPv6 FQDN. |
| `diagnose firewall internet-service` | Internet service in the kernel. |
| `diagnose firewall internet-service list <section>` | List Internet Service. |
| `diagnose firewall internet-service-app-ctrl` | Application control internet service in the kernel. |
| `diagnose firewall internet-service-app-ctrl list <ID>` | List application control entries in the kernel. |
| `diagnose firewall internet-service-app-ctrl6` | Application control internet service for IPv6 in the kernel. |
| `diagnose firewall internet-service-app-ctrl6 list <ID>` | List IPv6 application control entries in the kernel. |
| `diagnose firewall internet-service-cache` | Internet Service database cache entries in the kernel. |
| `diagnose firewall internet-service-cache list` | List Internet Service databse cache entries in the kernel. |
| `diagnose firewall internet-service-custom` | Custom Internet Service in the kernel. |
| `diagnose firewall internet-service-custom list <name>` | List Custom Internet Service. |
| `diagnose firewall internet-service-disable` | Internet Service disable entries in the kernel. |
| `diagnose firewall internet-service-disable list <ID>` | List Internet Service disable entries. |
| `diagnose firewall internet-service-extension` | Internet Service extension in the kernel. |
| `diagnose firewall internet-service-extension list <ID>` | List Internet Service extension. |
| `diagnose firewall internet-service-fortiguard` | Fortiguard Internet Service in the kernel. |
| `diagnose firewall internet-service-fortiguard list <name>` | List Fortiguard Internet Service. |
| `diagnose firewall internet-service-prio-id` | Internet service ID in firewall polcy, shaping policy, SD-WAN rule, static route, and router policy. |
| `diagnose firewall internet-service-prio-id list` | List Internet Service Priority ID. |
| `diagnose firewall internet-service6` | Internet service6 in the kernel. |
| `diagnose firewall internet-service6 list <section>` | List Internet Service6. |
| `diagnose firewall internet-service6-cache` | Internet Service database cache entries for IPv6 in the kernel. |
| `diagnose firewall internet-service6-cache list` | List Internet Service database cache entries for IPv6 in the kernel. |
| `diagnose firewall internet-service6-custom` | Custom Internet Service6 in the kernel. |
| `diagnose firewall internet-service6-custom list <name>` | List Custom Internet Service. |
| `diagnose firewall internet-service6-disable` | Internet Service6 disable entries in the kernel. |
| `diagnose firewall internet-service6-disable list <ID>` | List Internet Service6 disable entries. |
| `diagnose firewall internet-service6-extension` | Internet Service6 extension in the kernel. |
| `diagnose firewall internet-service6-extension list <ID>` | List Internet Service6 extension. |
| `diagnose firewall internet-service6-fortiguard` | Internet Service6 fortiguard in the kernel. |
| `diagnose firewall internet-service6-fortiguard list <ID>` | List Internet Service6 fortiguard. |
| `diagnose firewall internet-service6-prio-id` | Internet service ID in firewall polcy, SD-WAN rule, and router policy. |
| `diagnose firewall internet-service6-prio-id list` | List Internet Service6 Priority ID. |
| `diagnose firewall ip-translation` | IP translation. |
| `diagnose firewall ip-translation list` | List IP translation table. |
| `diagnose firewall ipgeo` | IP geolocation. |
| `diagnose firewall ipgeo copyright-notice` | Copyright note. |
| `diagnose firewall ipgeo country-list` | List all countries. |
| `diagnose firewall ipgeo ip-list <name>` | List IP info of country. |
| `diagnose firewall ipgeo ip2country <ip>` | Get country info for the IP. |
| `diagnose firewall ipgeo ip6-list <name>` | List IPv6 info of country. |
| `diagnose firewall ipgeo override` | Print out all user defined IP geolocation data. |
| `diagnose firewall iplist` | IP list. |
| `diagnose firewall iplist list` | list |
| `diagnose firewall iplist list optimized` | List optimized iplist. |
| `diagnose firewall iplist6` | IPv6 list. |
| `diagnose firewall iplist6 list` | list |
| `diagnose firewall iplist6 list optimized` | List optimized iplist6. |
| `diagnose firewall ipmac` | ipmac |
| `diagnose firewall ipmac add <xxx.xxx.xxx.xxx> <xx:xx:xx:xx:xx:xx> <drop\|accept>` | add |
| `diagnose firewall ipmac delete <xxx.xxx.xxx.xxx> <xx:xx:xx:xx:xx:xx>` | delete |
| `diagnose firewall ipmac list` | list |
| `diagnose firewall ipmac status` | status |
| `diagnose firewall ippool` | One-to-one/PBA IP pool. |
| `diagnose firewall ippool filter` | Diag ippool list with filters. |
| `diagnose firewall ippool filter clear` | Clear diag ippool filter. |
| `diagnose firewall ippool filter name` | Ippool pool name. |
| `diagnose firewall ippool get-priv <public-ip> <public-port>` | Query private info of a public IP/Port |
| `diagnose firewall ippool get-pub <private-ip>` | Query public info of a private IPv4 |
| `diagnose firewall ippool get-pub6 <private-ip>` | Query public info of a private IPv6 |
| `diagnose firewall ippool list` | list |
| `diagnose firewall ippool list nat-ip` | List allocated IP in ippool. Take ippool names as arguments. |
| `diagnose firewall ippool list pba` | List PBA in ippool. Take ippool names as arguments. |
| `diagnose firewall ippool list user` | List users of ippool. Take ippool names as arguments. |
| `diagnose firewall ippool reset-log-stats` | reset log statistics |
| `diagnose firewall ippool stats` | statistics |
| `diagnose firewall ippool-all` | Any IP pool. |
| `diagnose firewall ippool-all list` | list |
| `diagnose firewall ippool-all stats <name>` | statistics |
| `diagnose firewall ippool-fixed-range` | Fixed range IP pool. |
| `diagnose firewall ippool-fixed-range list` | list |
| `diagnose firewall ippool-fixed-range list natip <xxx.xxx.xxx.xxx>[-<xxx.xxx.xxx.xxx>]` | NAT IP. |
| `diagnose firewall ippool-nptv6` | NPTv6 IP pool. |
| `diagnose firewall ippool-nptv6 natip <xxxx:xxxx:xxxx:xxxx:xxxx:xxxx:xxxx:xxxx>` | NAT IPV6. |
| `diagnose firewall iprope` | iprope |
| `diagnose firewall iprope appctrl` | List application control lists. |
| `diagnose firewall iprope appctrl list` | List application control lists. |
| `diagnose firewall iprope appctrl shaper` | application control app shapers. |
| `diagnose firewall iprope appctrl shaper list` | List application control app shapers. |
| `diagnose firewall iprope appctrl stats` | Application control app statistics. |
| `diagnose firewall iprope appctrl stats clear` | Clear application control app statistics. |
| `diagnose firewall iprope appctrl stats list` | List application control app statistics. |
| `diagnose firewall iprope appctrl status` | Application control list status. |
| `diagnose firewall iprope clear` | Clear policy statistic. |
| `diagnose firewall iprope list <No.>` | List. |
| `diagnose firewall iprope lookup <src_ip> <src_port> <dst_ip> <dst_port> <protocol> <device> <pol_` | Lookup firewall policy that matches provided criteria. |
| `diagnose firewall iprope show` | Show policy statistic. |
| `diagnose firewall iprope state` | state |
| `diagnose firewall iprope top <No.> <String> <Integer>` | Show top N policy statistics within a group. |
| `diagnose firewall iprope6` | iprope6 |
| `diagnose firewall iprope6 clear` | Clear policy statistic. |
| `diagnose firewall iprope6 list <No.>` | list |
| `diagnose firewall iprope6 show` | Show policy statistic. |
| `diagnose firewall iprope6 state` | state |
| `diagnose firewall iprope6 top <No.> <String> <Integer>` | Show top N policy statistics within a group. |
| `diagnose firewall ipv6-ehf` | IPv6 extension header filter. |
| `diagnose firewall ipv6-ehf list` | List ipv6-eh-filter. |
| `diagnose firewall network-service-dynamic` | Dynamic Network Service in the kernel. |
| `diagnose firewall network-service-dynamic add <name> <ip> <port>` | Add Dynamic Network Service. |
| `diagnose firewall network-service-dynamic list <name>` | List Dynamic Network Service. |
| `diagnose firewall packet` | Packet statistics. |
| `diagnose firewall packet distribution` | Show distribution statistics. |
| `diagnose firewall pcp-mapping` | PCP mapping list. |
| `diagnose firewall pcp-mapping filter` | List/flush mapping with filters. |
| `diagnose firewall pcp-mapping filter clear` | Clear PCP mapping filter. |
| `diagnose firewall pcp-mapping filter client-ip <xxx.xxx.xxx.xxx>` | Client IP address. |
| `diagnose firewall pcp-mapping filter ext-ip <xxx.xxx.xxx.xxx>` | External IP address. |
| `diagnose firewall pcp-mapping filter ext-port <xxxx>` | Externel port. |
| `diagnose firewall pcp-mapping filter intl-ip <xxx.xxx.xxx.xxx>` | Internal IP address. |
| `diagnose firewall pcp-mapping filter pool <xx>` | Pool ID. |
| `diagnose firewall pcp-mapping filter protocol <xx>` | Protocol number. |
| `diagnose firewall pcp-mapping filter remote-ip <xxx.xxx.xxx.xxx>` | Remote IP address. |
| `diagnose firewall pcp-mapping filter remote-port <xxxx>` | Remote port. |
| `diagnose firewall pcp-mapping flush` | flush |
| `diagnose firewall pcp-mapping flush inbound` | Flush PCP MAP mapping. |
| `diagnose firewall pcp-mapping flush outbound` | Flush PCP PEER mapping. |
| `diagnose firewall pcp-mapping list` | list |
| `diagnose firewall pcp-mapping list inbound` | List PCP MAP mapping. |
| `diagnose firewall pcp-mapping list outbound` | List PCP PEER mapping. |
| `diagnose firewall proute` | Policy route. |
| `diagnose firewall proute clear <number>` | Clear policy routing stats. |
| `diagnose firewall proute list <number>` | List policy routing. |
| `diagnose firewall proute show <number>` | Show policy routing stats. |
| `diagnose firewall proute6` | IPv6 policy route. |
| `diagnose firewall proute6 clear <number>` | Clear IPv6 policy routing stats. |
| `diagnose firewall proute6 list` | List IPv6 policy routing. |
| `diagnose firewall proute6 show <number>` | Show IPv6 policy routing stats. |
| `diagnose firewall route_tag` | Route tag. |
| `diagnose firewall route_tag list <number>` | List Route tag address. |
| `diagnose firewall route_tag_v6` | route_tag_v6. |
| `diagnose firewall route_tag_v6 list <number>` | List Route tag address v6. |
| `diagnose firewall schedule` | schedule |
| `diagnose firewall schedule debug <level>` | Set policy schedule debug level. |
| `diagnose firewall schedule list` | List schedule. |
| `diagnose firewall schedule reload` | Reload schedule. |
| `diagnose firewall sf-addresses` | Security Fabric device addresses. |
| `diagnose firewall sf-addresses list` | List IP addresses of Fortinet devices configured in the Security Fabric. |
| `diagnose firewall shaper` | shapers |
| `diagnose firewall shaper dynamic-shaper` | Dynamic shapers. |
| `diagnose firewall shaper dynamic-shaper flush` | Flush all dynamic shapers. |
| `diagnose firewall shaper dynamic-shaper list` | List Dynamic shapers. |
| `diagnose firewall shaper dynamic-shaper list ip <IP addr>` | IPv4 address. |
| `diagnose firewall shaper dynamic-shaper list ipv6 <IPv6 addr>` | IPv6 address. |
| `diagnose firewall shaper dynamic-shaper list user <string>` | User name. |
| `diagnose firewall shaper dynamic-shaper stats` | Dynamic shapers statistic. |
| `diagnose firewall shaper per-ip-shaper` | Traffic shapers. |
| `diagnose firewall shaper per-ip-shaper clear` | Per-IP clear statistic data. |
| `diagnose firewall shaper per-ip-shaper list` | List per-IP shapers. |
| `diagnose firewall shaper per-ip-shaper state` | Per-IP shapers state. |
| `diagnose firewall shaper per-ip-shaper stats` | Per-IP shapers statistic. |
| `diagnose firewall shaper traffic-shaper` | Traffic shapers. |
| `diagnose firewall shaper traffic-shaper list` | List traffic shapers. |
| `diagnose firewall shaper traffic-shaper state` | Global traffic shaper state. |
| `diagnose firewall shaper traffic-shaper stats` | Traffic shaper statistics. |
| `diagnose firewall shaper traffic-shaper stats clear <name>` | Clear traffic shaper statistics. |
| `diagnose firewall shaper traffic-shaper stats list` | List traffic shaper statistics. |
| `diagnose firewall uuid` | UUID list. |
| `diagnose firewall uuid list <type>` | list |
| `diagnose firewall vendor-mac` | Vendor MAC in the kernel. |
| `diagnose firewall vendor-mac list` | List Vendor MAC Entries. |
| `diagnose firewall vip` | VIP diagnostics. |
| `diagnose firewall vip realserver` | Load balance real servers. |
| `diagnose firewall vip realserver clear` | Clear firewall VIP, VIP6 real server statistics. |
| `diagnose firewall vip realserver clear vip <name> <IPv4\|IPv6\|all>` | Clear VIP real server statistics. |
| `diagnose firewall vip realserver clear vip6 <name> <IPv4\|IPv6\|all>` | Clear VIP6 real server statistics. |
| `diagnose firewall vip realserver down <name> <xxx.xxx.xxx.xxx>` | Change address down. |
| `diagnose firewall vip realserver healthcheck` | Server health check. |
| `diagnose firewall vip realserver healthcheck stats` | Health check statistics. |
| `diagnose firewall vip realserver healthcheck stats clear` | Clear health check statistics. |
| `diagnose firewall vip realserver healthcheck stats show` | Show health check statistics. |
| `diagnose firewall vip realserver list` | list |
| `diagnose firewall vip realserver up <name> <xxx.xxx.xxx.xxx>` | Change address up. |
| `diagnose firewall vip virtual-server` | Virtual-server diagnostics. |
| `diagnose firewall vip virtual-server filter` | Filter for various virtual server diagnostics. |
| `diagnose firewall vip virtual-server filter clear` | Erase the current filter. |
| `diagnose firewall vip virtual-server filter dst <ip-address>` | Destination address range to filter by. |
| `diagnose firewall vip virtual-server filter dst-port <port>` | Destination port range to filter by. |
| `diagnose firewall vip virtual-server filter list` | Display the current filter. |
| `diagnose firewall vip virtual-server filter name <name>` | VIP name to filter by. |
| `diagnose firewall vip virtual-server filter negate` | Negate the specified filter parameter. |
| `diagnose firewall vip virtual-server filter negate dst-addr` | Negate IPv4 destination address. |
| `diagnose firewall vip virtual-server filter negate dst-port` | Negate destination port. |
| `diagnose firewall vip virtual-server filter negate name` | Negate name. |
| `diagnose firewall vip virtual-server filter negate src-addr` | Negate IPv4 source address. |
| `diagnose firewall vip virtual-server filter negate src-port` | Negate source port. |
| `diagnose firewall vip virtual-server filter negate vd` | Negate virtual domain. |
| `diagnose firewall vip virtual-server filter negate worker` | Negate worker index. |
| `diagnose firewall vip virtual-server filter src <ip-address>` | Source address range to filter by. |
| `diagnose firewall vip virtual-server filter src-port <port>` | Source port range to filter by. |
| `diagnose firewall vip virtual-server filter vd <index>` | Index of virtual domain. -1 matches all. |
| `diagnose firewall vip virtual-server filter worker <index>` | Index of worker. -1 matches all. |
| `diagnose firewall vip virtual-server real-server` | Real-server diagnostics. |
| `diagnose firewall vip virtual-server real-server list` | List servers. |
| `diagnose firewall vip virtual-server stats` | Statistics. |
| `diagnose firewall vip virtual-server stats clear` | Clear all statistics. |
| `diagnose firewall vip virtual-server stats crypto-clear` | Clear SSL crypto statistics. |
| `diagnose firewall vip virtual-server stats http` | HTTP statistics. |
| `diagnose firewall vip virtual-server stats http all` | Per-process HTTP statistics. |
| `diagnose firewall vip virtual-server stats http clear` | Clear HTTP statistics. |
| `diagnose firewall vip virtual-server stats http list` | List HTTP statistics. |
| `diagnose firewall vip virtual-server stats list` | List all statistics. |
| `diagnose firewall vip virtual-server stats operational` | Operational info and statistics. |
| `diagnose firewall vip virtual-server stats operational all` | Display per-process operational info and statistics. |
| `diagnose firewall vip virtual-server stats operational list` | Display operational info and statistics. |
| `diagnose firewall vip virtual-server stats ssl` | SSL statistics. |
| `diagnose firewall vip virtual-server stats ssl all` | Per-process SSL statistics. |
| `diagnose firewall vip virtual-server stats ssl clear` | Clear SSL statistics. |
| `diagnose firewall vip virtual-server stats ssl list` | List SSL statistics. |
| `diagnose firewall vip virtual-server stats summary` | Summary statistics. |
| `diagnose firewall vip virtual-server stats summary all` | Per-process summary statistics. |
| `diagnose firewall vip virtual-server stats summary clear` | Clear summary statistics. |
| `diagnose firewall vip virtual-server stats summary list` | List summary statistics. |
| `diagnose firewall vip virtual-server test` | Tests for internal use. |
| `diagnose firewall vip virtual-server test benchmark` | Crypto performance tests. |
| `diagnose firewall vip virtual-server test benchmark rand` | RAND. |
| `diagnose firewall vip virtual-server test benchmark rsa` | RSA decryption. |
| `diagnose firewall vip virtual-server test key-exchange sync` | sync Synchronous key-exchange (default). |
| `diagnose firewall vip virtual-server test next-proto` | Enable/disable next-proto negotiation. |
| `diagnose firewall vip virtual-server test next-proto disable` | Disable next-proto negotiation. |
| `diagnose firewall vip virtual-server test next-proto enable` | Enable next-proto negotiation. |
| `diagnose firewall vip virtual-server test rsa-blinding enable` | enable Enable RSA blinding (default). |
| `diagnose firewall vip virtual-server test ssl` | SSL. |
| `diagnose firewall vip virtual-server test ssl async` | Asynchronous SSL (default). |
| `diagnose firewall vip virtual-server test ssl sync` | Synchronous SSL. |

## diagnose forticare

| Syntax | Description |
|---|---|
| `diagnose forticare cnreg-code-list` | List known ISO 3166-1 numeric country/region codes. |
| `diagnose forticare direct-registration` | Direct registration port. |
| `diagnose forticare direct-registration country-data <cnreg-code>` | Country data operation. |
| `diagnose forticare direct-registration organization-list` | Organization list operation. |
| `diagnose forticare direct-registration product-deregister <accountID> <password>` | Unit deregistration operation. |
| `diagnose forticare direct-registration product-registration` | Product registration operation. |
| `diagnose forticare direct-registration product-transfer <old-accountID> <password> <new-accountID>` | Product transfer operation. |
| `diagnose forticare direct-registration reseller-list <cnreg-code>` | Reseller list operation. |

## diagnose fortiguard-resources

| Syntax | Description |
|---|---|
| `diagnose fortiguard-resources delete` | Deletes all downloaded files for a FortiGuard resource, restores the original copy if available. |
| `diagnose fortiguard-resources delete app-categories` | Application categories. |
| `diagnose fortiguard-resources delete app-info <id>` | Application info for a given ID. If no ID given, deletes all application info resources. |
| `diagnose fortiguard-resources delete dlp-object <id>` | DLP object info for a given ID. If no ID given, deletes all DLP object info resources. |
| `diagnose fortiguard-resources delete ips-information <id>` | IPS information for a given ID. If no ID given, deletes all IPS info resources. |
| `diagnose fortiguard-resources delete prefix-links` | Prefix links. |
| `diagnose fortiguard-resources delete sprite-casb` | Application icon sprite CASB (CSS & PNG). |
| `diagnose fortiguard-resources delete sprite-isdb` | Application icon sprite ISDB (CSS & PNG). |
| `diagnose fortiguard-resources delete sprite-map` | Application icon sprite map (CSS & PNG). |
| `diagnose fortiguard-resources delete static-links` | Static links. |
| `diagnose fortiguard-resources delete wf-categories` | Web filter categories. |
| `diagnose fortiguard-resources delete-all` | Deletes all downloaded FortiGuard resource files (debug image only). |
| `diagnose fortiguard-resources downloads` | Settings for download of FortiGuard resources. |
| `diagnose fortiguard-resources downloads disable` | Disable GUI downloading of resources from FortiGuard. |
| `diagnose fortiguard-resources downloads enable` | Enable GUI downloading of resources from FortiGuard. |
| `diagnose fortiguard-resources info` | View file information of a downloaded FortiGuard resource. |
| `diagnose fortiguard-resources info app-categories` | Application categories. |
| `diagnose fortiguard-resources info app-info <id>` | Application info for a given ID. |
| `diagnose fortiguard-resources info dlp-object <id>` | DLP object info for a given ID. |
| `diagnose fortiguard-resources info ips-information <id>` | IPS information for a given ID. |
| `diagnose fortiguard-resources info prefix-links` | Prefix links. |
| `diagnose fortiguard-resources info sprite-casb.css` | Application icon sprite CASB (CSS). |
| `diagnose fortiguard-resources info sprite-casb.png` | Application icon sprite CASB (PNG). |
| `diagnose fortiguard-resources info sprite-isdb.css` | Application icon sprite ISDB (CSS). |
| `diagnose fortiguard-resources info sprite-isdb.png` | Application icon sprite ISDB (PNG). |
| `diagnose fortiguard-resources info sprite-map.css` | Application icon sprite map (CSS). |
| `diagnose fortiguard-resources info sprite-map.png` | Application icon sprite map (PNG). |
| `diagnose fortiguard-resources info static-links` | Static links. |
| `diagnose fortiguard-resources info wf-categories` | Web filter categories. |
| `diagnose fortiguard-resources log` | Shows logs for FortiGuard resource prefetch. |
| `diagnose fortiguard-resources log all` | All FortiGuard resources. |
| `diagnose fortiguard-resources log app-categories` | Application categories. |
| `diagnose fortiguard-resources log app-info` | Application info for a given ID. |
| `diagnose fortiguard-resources log fortiap-end-of-support` | FortiAP product life cycle information. |
| `diagnose fortiguard-resources log ips-information` | IPS information for a given ID. |
| `diagnose fortiguard-resources log maintainer` | FortiGuard resource maintainer log. |
| `diagnose fortiguard-resources log prefix-links` | Prefix links. |
| `diagnose fortiguard-resources log sprite-casb` | Application icon sprite CASB (CSS & PNG). |
| `diagnose fortiguard-resources log sprite-isdb` | Application icon sprite ISDB (CSS & PNG). |
| `diagnose fortiguard-resources log sprite-map` | Application icon sprite map (CSS & PNG). |
| `diagnose fortiguard-resources log static-links` | Static links. |
| `diagnose fortiguard-resources log wf-categories` | Web filter categories. |
| `diagnose fortiguard-resources update` | Deletes cached files and force downloads the FortiGuard resource (ignores GUI enable/disable). |
| `diagnose fortiguard-resources update app-categories` | Application categories. |
| `diagnose fortiguard-resources update app-info <id>` | Application info for a given ID. |
| `diagnose fortiguard-resources update dlp-object <id>` | DLP object info for a given ID. |
| `diagnose fortiguard-resources update ips-information <id>` | IPS information for a given ID. |
| `diagnose fortiguard-resources update prefix-links` | Prefix links. |
| `diagnose fortiguard-resources update sprite-casb` | Application icon sprite CASB (CSS & PNG). |
| `diagnose fortiguard-resources update sprite-isdb` | Application icon sprite ISDB (CSS & PNG). |
| `diagnose fortiguard-resources update sprite-map` | Application icon sprite map (CSS & PNG). |
| `diagnose fortiguard-resources update static-links` | Static links. |
| `diagnose fortiguard-resources update wf-categories` | Web filter categories. |

## diagnose fortinet-secure-module

| Syntax | Description |
|---|---|
| `diagnose fortinet-secure-module debug` | Global fortinet-secure-module debug log settings. |
| `diagnose fortinet-secure-module debug reset` | Disable all fortinet secure module related debug logging. |
| `diagnose fortinet-secure-module domain` | Daemon Application Domain and PID. |
| `diagnose fortinet-secure-module domain debug <domain-id> <debug-level>` | Set debug flag of a Domain. (0-Disable, 1-Warning, 2-Notice, 3-Info, 4-Calltrace) |
| `diagnose fortinet-secure-module domain list <pid>` | List the application domains for all currently running processes. |
| `diagnose fortinet-secure-module domain mac-mode learning <domain-id>` | learning Set Path-based MAC to Learning Mode |
| `diagnose fortinet-secure-module image-integrity-check enable` | enable Enable image-integrity-check in Fortinet Secure Module for test purpose. |
| `diagnose fortinet-secure-module mac-mode` | Path-based MAC learning/enforced/disable mode setting |
| `diagnose fortinet-secure-module mac-mode disable` | Configure Fortinet Secure Module MAC-mode to disable mode. |
| `diagnose fortinet-secure-module mac-mode enforced` | Configure Fortinet Secure Module MAC-mode to enforced mode. |
| `diagnose fortinet-secure-module mac-mode learning` | Configure Fortinet Secure Module MAC-mode to learning mode. |

## diagnose fortitoken

| Syntax | Description |
|---|---|
| `diagnose fortitoken debug` | Debug enable/disable. |
| `diagnose fortitoken debug disable` | Disable debug output. |
| `diagnose fortitoken debug enable` | Enable debug output. |
| `diagnose fortitoken test <id> <code> <next code> <drift range>` | Test FortiToken with screen setting for drift of internal clock. |

## diagnose fortitoken-cloud

| Syntax | Description |
|---|---|
| `diagnose fortitoken-cloud clear` | Clear server connection settings for diagnostics. |
| `diagnose fortitoken-cloud debug` | Enable/disable debug output. |
| `diagnose fortitoken-cloud debug disable` | Disable debug output. |
| `diagnose fortitoken-cloud debug enable` | Enable debug output. |
| `diagnose fortitoken-cloud debug info` | Debug status. |
| `diagnose fortitoken-cloud delete <string>` | Command to delete a user. |
| `diagnose fortitoken-cloud migrate-ftm <string>` | Perform FTM license migration. |
| `diagnose fortitoken-cloud server <xxx.xxx.xxx.xxx> <xxx>` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |
| `diagnose fortitoken-cloud set-http <number>` | Set HTTP status return code for diagnostics only. |
| `diagnose fortitoken-cloud show <string>` | Display diagnostics information. |
| `diagnose fortitoken-cloud sync <user type>` | Synchronize user information with FortiToken Cloud. |
| `diagnose fortitoken-cloud update <string>` | Update cache data manually. |

## diagnose fortiview

| Syntax | Description |
|---|---|
| `diagnose fortiview device` | device |
| `diagnose fortiview result` | result |
| `diagnose fortiview sortby` | sortby |
| `diagnose fortiview time` | time |
| `diagnose fortiview view` | view |

## diagnose geoip

| Syntax | Description |
|---|---|
| `diagnose geoip anycast-change-count` | Anycast change count value. |
| `diagnose geoip anycast-change-count get` | Get the anycast change count value. |
| `diagnose geoip anycast-change-count recalculate` | Recalculate the anycast change count value. |
| `diagnose geoip delete-geoip-db` | Delete geography IP database currently saved on this FortiGate unit. |
| `diagnose geoip geoip-query <ip>` | Query FortiGuard service for geography information based on IP address. |
| `diagnose geoip ip2country <ip>` | Query local geography IP database for country information based on IP address. |
| `diagnose geoip iprange` | List IP ranges of specified country. |
| `diagnose geoip iprange6` | List IPv6 ranges of specified country. |

## diagnose hardware

| Syntax | Description |
|---|---|
| `diagnose hardware certificate` | Verify certificates. |
| `diagnose hardware deviceinfo` | Get device information. |
| `diagnose hardware deviceinfo cp8` | Display cp8 information. |
| `diagnose hardware deviceinfo cp8 brief` |  |
| `diagnose hardware deviceinfo cp8 cmdq0` |  |
| `diagnose hardware deviceinfo cp8 cmdq1` |  |
| `diagnose hardware deviceinfo cp8 cmdq2` |  |
| `diagnose hardware deviceinfo cp8 cmdq3` |  |
| `diagnose hardware deviceinfo cp8 registers` |  |
| `diagnose hardware deviceinfo disk` | Display information of all disks. |
| `diagnose hardware deviceinfo flash` | Display information of flash spare block counts and firmware version. |
| `diagnose hardware deviceinfo nic` | Display NIC information. |
| `diagnose hardware deviceinfo nic-channel` | Display NIC channels. |
| `diagnose hardware deviceinfo nic-clear-stats` | Clear NIC switch error count. |
| `diagnose hardware deviceinfo nic-details` | Display detailed NIC information. |
| `diagnose hardware deviceinfo nic-stats` | Display NIC statistics. |
| `diagnose hardware deviceinfo psu` | Display power supply information. |
| `diagnose hardware deviceinfo rps` | Display power supply information. |
| `diagnose hardware deviceinfo tpm` | Display information of TPM chip information. |
| `diagnose hardware getcbp` | Get current CBP mode state. |
| `diagnose hardware ioport` | Read/write data via IO port. |
| `diagnose hardware ioport byte` | Read/write byte via IO port. |
| `diagnose hardware ioport long` | Read/write long via IO port. |
| `diagnose hardware ioport word` | Read/write word via IO port. |
| `diagnose hardware lspci` | List PCI parameters. |
| `diagnose hardware mii` | Access mii registers. |
| `diagnose hardware setcbp` | Set CBP mode before CBP tests. |
| `diagnose hardware setpci` | Set PCI parameters. |
| `diagnose hardware shared-port` | get/set shared port medium type |
| `diagnose hardware sysinfo` | Get system information. |
| `diagnose hardware sysinfo conserve` | Display information about memory conservation status. |
| `diagnose hardware sysinfo cpu` | Display detailed information for all installed CPU(s). |
| `diagnose hardware sysinfo cpu_temp` | Display CPU temperature every x seconds. |
| `diagnose hardware sysinfo interrupts` | Display system interrupts information. |
| `diagnose hardware sysinfo iomem` | Display memory map of I/O ports. |
| `diagnose hardware sysinfo ioports` | Display address list of I/O ports. |
| `diagnose hardware sysinfo memory` | Display system memory information. |
| `diagnose hardware sysinfo mtrr` | Display memory type range register. |
| `diagnose hardware sysinfo slab` | Display memory allocation information. |
| `diagnose hardware sysinfo supply_voltage` | Display power supply voltage every x seconds. |
| `diagnose hardware test` | hardware test. |
| `diagnose hardware test 3g4g` | Perform 3G4G related test. |
| `diagnose hardware test 3g4g detect` | 3g4g Device Detection |
| `diagnose hardware test 5g` | Perform 5G related test. |
| `diagnose hardware test 5g detect` | 5G Device Detection |
| `diagnose hardware test alarm` | Perform alarm related test |
| `diagnose hardware test alarm main` | Test most critical components of the DIDO circuit |
| `diagnose hardware test asic` | Perform ASIC related test. |
| `diagnose hardware test asic ddr` | FortiASIC DDR Test |
| `diagnose hardware test asic eei` | FortiASIC EEI Test |
| `diagnose hardware test asic ipsa` | FortiASIC IPSA Test |
| `diagnose hardware test asic ssl` | FortiASIC SSL Test |
| `diagnose hardware test bios` | Perform BIOS related test. |
| `diagnose hardware test bios checksum` | BIOS Image Checksum |
| `diagnose hardware test bios license` | Check License |
| `diagnose hardware test bios pkey-encryption` | Check Private Key Encryption |
| `diagnose hardware test bios sysid` | Check System ID |
| `diagnose hardware test ble` | Perform bluetooth related test |
| `diagnose hardware test ble detect` | BLE Device Detection |
| `diagnose hardware test button` | Perform button related test. |
| `diagnose hardware test button ble` | BLE/RESET Button |
| `diagnose hardware test button intruder` | Intruder Switch Button |
| `diagnose hardware test button nmi` | NMI Button |
| `diagnose hardware test button reset` | Reset Button |
| `diagnose hardware test cpld` | Perform CPLD related test. |
| `diagnose hardware test cpld cpld` | CPLD Revision Check |
| `diagnose hardware test cpu` | Perform CPU related test. |
| `diagnose hardware test cpu model` | Check CPU Model |
| `diagnose hardware test cpu numa` | Check NUMA Node |
| `diagnose hardware test cpu upi` | UPI Link Test |
| `diagnose hardware test disk` | Perform disk related test. |
| `diagnose hardware test disk file-data` | File Test (data) |
| `diagnose hardware test disk file-data2` | File Test (data2) |
| `diagnose hardware test disk file-varlog` | Logdisk File Test |
| `diagnose hardware test disk hdd-block-wrv` | HDD Single Block Write/Read/Verify Test |
| `diagnose hardware test dsl` | Perform DSL related test |
| `diagnose hardware test dsl linkup` | DSL link up test |
| `diagnose hardware test info` | Show test parameters etc. |
| `diagnose hardware test led` | Perform LED related test. |
| `diagnose hardware test led nic-led` | Network Interface Led Test |
| `diagnose hardware test led poe-led` | POE Led Test |
| `diagnose hardware test led signed-firmware-led` | Signed Firmware Led and Security Level Test |
| `diagnose hardware test led sys-led` | System Led Test |
| `diagnose hardware test memory` | Perform memory related test. |
| `diagnose hardware test memory bit-flip` | Memory Bit Flip |
| `diagnose hardware test memory bit-shift` | Memory Bit Shift |
| `diagnose hardware test memory random` | Memory Random Value |
| `diagnose hardware test memory sequence` | Memory Sequential Value |
| `diagnose hardware test memory solid-bits` | Memory Solid Bits |
| `diagnose hardware test network` | Perform network related test. |
| `diagnose hardware test network detect` | Network Interface Link Detection |
| `diagnose hardware test network init` | Network Interface Initialization |
| `diagnose hardware test network loopback` | Network Interface Loopback Test |
| `diagnose hardware test npu` | Perform NPU related test. |
| `diagnose hardware test npu inc-np7-ddr` | NP7 DDR Test Incremental Value |
| `diagnose hardware test npu inc-np7lite-ddr` | NP7LITE DDR Test Incremental Value |
| `diagnose hardware test npu np6-ddr` | NP6 DDR Test |
| `diagnose hardware test npu np6lite-ddr` | NP6LITE DDR Test |
| `diagnose hardware test npu np6xlite-ddr` | NP6XLITE DDR Test |
| `diagnose hardware test npu rand-np7-ddr` | NP7 DDR Test Random Value |
| `diagnose hardware test npu rand-np7lite-ddr` | NP7LITE DDR Test Random Value |
| `diagnose hardware test npu walk0-np7-ddr` | NP7 DDR Test Walkzero |
| `diagnose hardware test npu walk0-np7lite-ddr` | NP7LITE DDR Test Walkzero |
| `diagnose hardware test npu walk1-np7-ddr` | NP7 DDR Test Walkone |
| `diagnose hardware test npu walk1-np7lite-ddr` | NP7LITE DDR Test Walkone |
| `diagnose hardware test pci` | Perform PCI related test. |
| `diagnose hardware test pci device-check` | PCI Device Check |
| `diagnose hardware test pci list` | PCI Device List |
| `diagnose hardware test serial` | Perform serial related test. |
| `diagnose hardware test serial 115200` | Data serial port 115200 baud rate test |
| `diagnose hardware test serial 9600` | Data serial port 9600 baud rate test |
| `diagnose hardware test stress` | Stress test. |
| `diagnose hardware test stress output` | Enable or disable stress output. |
| `diagnose hardware test stress start` | Start stress tests. |
| `diagnose hardware test stress stop` | Stop stress tests. |
| `diagnose hardware test suite <all\|pcba\|stress\|rack-burn-in>` | Run a test suite. |
| `diagnose hardware test system` | Perform system related test. |
| `diagnose hardware test system cpu-config` | CPU Configuration Check |
| `diagnose hardware test system memory-config` | Memory Configuration Check |
| `diagnose hardware test system network-config` | Network Configuration Check |
| `diagnose hardware test system storage-config` | Storage Configuration Check |
| `diagnose hardware test tpm` | Perform tpm related test |
| `diagnose hardware test tpm detect` | TPM Device Detection |
| `diagnose hardware test tpm selftest` | TPM Device Self Test |
| `diagnose hardware test usb` | Perform USB related test |
| `diagnose hardware test usb 2.0` | USB 2.0 Test |
| `diagnose hardware test usb 3.0` | USB 3.0 Test |
| `diagnose hardware test wifi` | Perform WiFi related test. |
| `diagnose hardware test wifi detect` | Wifi Device Detection |

## diagnose http_authd

| Syntax | Description |
|---|---|
| `diagnose http_authd local-auth-token` | Local auth token table debug commands (debug build only). |
| `diagnose http_authd local-auth-token list` | List all local auth token table entries (debug build only). |
| `diagnose http_authd saml-dump` | SAML dump table debug commands. |
| `diagnose http_authd saml-dump clean` | Run periodic SAML dump cleanup manually (temporary entries expire in 90 seconds). |
| `diagnose http_authd saml-dump delete <id>` | Delete one of SAML dump entry. NOTE: This can only delete dummy entry (debug build only). |
| `diagnose http_authd saml-dump fill` | Fill up SAML dump table, to do stress testing (debug build only). |
| `diagnose http_authd saml-dump fill-most` | Fill up about 80% of SAML dump table (debug build only). |
| `diagnose http_authd saml-dump list` | List all SAML dump table entries (debug build only). |
| `diagnose http_authd saml-dump overflow` | Keep inserting dummy entry, even after filling up table (debug build only). |
| `diagnose http_authd session` | http_authd session entries. |
| `diagnose http_authd session debug` | Debug GUI session DB. |
| `diagnose http_authd session list` | List all http_authd DB entries. |

## diagnose internet-service

| Syntax | Description |
|---|---|
| `diagnose internet-service id <id>` | Internet Service ID. |
| `diagnose internet-service id-summary <id>` | Internet Service ID summary. |
| `diagnose internet-service info <vdname> <proto> <port> <ip> <prority-id-list>` | VD and 3T information, include vdname, protocol, port and IP address |
| `diagnose internet-service match <vdname> <ip> <netmask>` | Find all matched Internet Services for a specific IP address and netmask. |
| `diagnose internet-service memory-usage-dump` | Dump memory usage of the Internet Service Database |
| `diagnose internet-service sld <vdname> <ip>` | Find second level domain for a specific IP address in the ISDB. |
| `diagnose internet-service status-read` | read internet service loading status |

## diagnose internet-service6

| Syntax | Description |
|---|---|
| `diagnose internet-service6 id <id>` | Internet Service ID. |
| `diagnose internet-service6 id-summary <id>` | Internet Service ID summary. |
| `diagnose internet-service6 info <vdname> <proto> <port> <ip> <prority-id-list>` | VD and 3T information, include vdname, protocol, port and IP address |
| `diagnose internet-service6 match <vdname> <ip> <prefix>` | Find all matched Internet Services for a specific IP address and prefix. |

## diagnose internet-service-name

| Syntax | Description |
|---|---|
| `diagnose internet-service-name check-duplicate` | Check duplicate name for same Internet Service information. |
| `diagnose internet-service-name cleanup` | Clean up unused obsolete Internet Service name. |
| `diagnose internet-service-name list <internet-service-id> <country/aread-id> <region-id> <city-id>` | Search Internet Service name by detailed information. |

## diagnose ip

| Syntax | Description |
|---|---|
| `diagnose ip address` | IP addresses. |
| `diagnose ip address add <intf-name> <XXX.XXX.XXX.XXX> <XXX.XXX.XXX.XXX>` | Add IP address. |
| `diagnose ip address delete <intf-name> <XXX.XXX.XXX.XXX>` | Delete IP address. |
| `diagnose ip address list` | List IP addresses. |
| `diagnose ip arp` | ARP table. |
| `diagnose ip arp add <intf-name> <XXX.XXX.XXX.XXX> <XX:XX:XX:XX:XX:XX>` | Add an ARP entry. |
| `diagnose ip arp delete <intf-name> <XXX.XXX.XXX.XXX>` | Delete an ARP entry. |
| `diagnose ip arp list` | Show ARP table. |
| `diagnose ip gre-tunnel` | tunnels |
| `diagnose ip gre-tunnel flush` | Flush tunnels. |
| `diagnose ip gre-tunnel list` | Show tunnels. |
| `diagnose ip ipip-tunnel` | tunnels |
| `diagnose ip ipip-tunnel flush` | Flush tunnels. |
| `diagnose ip ipip-tunnel list` | Show tunnels. |
| `diagnose ip multicast` | Multicast information. |
| `diagnose ip multicast get-igmp-limit` | Get max IGMP states. |
| `diagnose ip multicast group-membership` | Multicast group membership. |
| `diagnose ip multicast mac` | Multicast MAC listing. |
| `diagnose ip multicast mfc-add <in-port> <src-ip> <group-ip> <out-ports-map> <vrf>` | add multicast forwarding cache |
| `diagnose ip multicast mfc-del <src-ip> <group-ip> <vrf>` | delete multicast forwarding cache |
| `diagnose ip multicast mfc-flush` | Flush multicast routes. |
| `diagnose ip multicast mroute` | Multicast FIB. |
| `diagnose ip multicast status` | Multicast status. |
| `diagnose ip multicast vif` | Multicast VIF device info. |
| `diagnose ip parp` | Proxy-ARP table. |
| `diagnose ip parp list` | Show Proxy-ARP table. |
| `diagnose ip proute` | Policy routing. |
| `diagnose ip proute match <XXX.XXX.XXX.XXX> <address string> <intf-name> <1-255> <0-65535> <0-` | Match policy route. |
| `diagnose ip route` | Routing table. |
| `diagnose ip route add <intf-name> <XXX.XXX.XXX.XXX> <XXX.XXX.XXX.XXX> <XXX.XXX.XXX.XXX> <1-255>` | Add static route. |
| `diagnose ip route bulk-add <intf-name> <XXX.XXX.XXX.XXX> <XXX.XXX.XXX.XXX> <0-32>` | Add a set of static routes. |
| `diagnose ip route bulk-delete <verify>` | Delete the set of static routes added by bulk-add. |
| `diagnose ip route bulk-list <all>` | List the set of static routes added by bulk-add. |
| `diagnose ip route list` | List routing table. |
| `diagnose ip route match <XXX.XXX.XXX.XXX> <XXX.XXX.XXX.XXX> <intf-name> <intf-name> <0-511>` | Match kernel route. |
| `diagnose ip router bfd` | BFD debug. |
| `diagnose ip router bfd all` | Enable/disable all debugging. |
| `diagnose ip router bfd cmdb` | Enable/disable BFD CMDB debug. |
| `diagnose ip router bfd events` | Enable/disable BFD events debug. |
| `diagnose ip router bfd filter` | Destination/neighbor IP to filter debug, or "clear". |
| `diagnose ip router bfd fsm` | Enable/disable BFD finite state machine debug. |
| `diagnose ip router bfd nl` | Enable/disable BFD ZebOS debug. |
| `diagnose ip router bfd packet` | Enable/disable BFD packets debug. |
| `diagnose ip router bfd show` | Show status of BFD debug. |
| `diagnose ip router bgp` | BGP protocol. |
| `diagnose ip router bgp all` | Enable all debugging. |
| `diagnose ip router bgp dampening` | BGP dampening. |
| `diagnose ip router bgp events` | BGP events. |
| `diagnose ip router bgp filters` | BGP filters. |
| `diagnose ip router bgp fsm` | BGP finite state machine. |
| `diagnose ip router bgp keepalives` | BGP keep alive messages. |
| `diagnose ip router bgp level` | Debug level. |
| `diagnose ip router bgp level critical` | Critical level. |
| `diagnose ip router bgp level error` | Error level. |
| `diagnose ip router bgp level info` | Information level. |
| `diagnose ip router bgp level none` | None level. |
| `diagnose ip router bgp level warn` | Warning level. |
| `diagnose ip router bgp nsm` | BGP NSM information. |
| `diagnose ip router bgp set-filter` | Set BGP debug output filter. |
| `diagnose ip router bgp show` | Show status of BGP debugging. |
| `diagnose ip router bgp updates` | BGP updates. |
| `diagnose ip router command` | Send command to routing daemon. |
| `diagnose ip router command show` | Send show command to imi. |
| `diagnose ip router command show-vrf` | Send show command to imi (in virtual router). |
| `diagnose ip router igmp` | IGMP debug. |
| `diagnose ip router igmp all` | All debugging. |
| `diagnose ip router igmp decode` | Decode debugging. |
| `diagnose ip router igmp encode` | Encode debugging. |
| `diagnose ip router igmp events` | Events debugging. |
| `diagnose ip router igmp fsm` | FSM debugging. |
| `diagnose ip router igmp level` | Debug level. |
| `diagnose ip router igmp level critical` | Critical level. |
| `diagnose ip router igmp level error` | Error level. |
| `diagnose ip router igmp level info` | Information level. |
| `diagnose ip router igmp level none` | None level. |
| `diagnose ip router igmp level warn` | Warning level. |
| `diagnose ip router igmp show` | Show status of IGMP debugging. |
| `diagnose ip router igmp tib` | TIB (tree-info-base) debugging. |
| `diagnose ip router isis` | IS-IS protocol. |
| `diagnose ip router isis all` | Enable all debugging. |
| `diagnose ip router isis events` | IS-IS Events. |
| `diagnose ip router isis ifsm` | IS-IS Interface State Machine. |
| `diagnose ip router isis level` | Debug level. |
| `diagnose ip router isis level critical` | Critical level. |
| `diagnose ip router isis level error` | Error level. |
| `diagnose ip router isis level info` | Information level. |
| `diagnose ip router isis level none` | None level. |
| `diagnose ip router isis level warn` | Warning level. |
| `diagnose ip router isis lsp` | IS-IS Link State PDU. |
| `diagnose ip router isis nfsm` | IS-IS Neighbor State Machine. |
| `diagnose ip router isis nsm` | IS-IS NSM information. |
| `diagnose ip router isis pdu` | IS-IS Protocol Data Unit. |
| `diagnose ip router isis show` | Show IS-IS debugging. |
| `diagnose ip router isis spf` | IS-IS SPF Calculation. |
| `diagnose ip router ospf` | OSPF protocol. |
| `diagnose ip router ospf all` | Enable all debugging. |
| `diagnose ip router ospf events` | OSPF events. |
| `diagnose ip router ospf ifsm` | OSPF Interface State Machine. |
| `diagnose ip router ospf level` | Debug level. |
| `diagnose ip router ospf level critical` | Critical level. |
| `diagnose ip router ospf level error` | Error level. |
| `diagnose ip router ospf level info` | Information level. |
| `diagnose ip router ospf level none` | None level. |
| `diagnose ip router ospf level warn` | Warning level. |
| `diagnose ip router ospf lsa` | OSPF Link State Advertisement. |
| `diagnose ip router ospf nfsm` | OSPF Neighbor State Machine. |
| `diagnose ip router ospf nsm` | OSPF NSM interface. |
| `diagnose ip router ospf packet` | OSPF Packets. |
| `diagnose ip router ospf route` | OSPF route information. |
| `diagnose ip router ospf show` | Show status of OSPF debugging. |
| `diagnose ip router pim-dm` | PIM dense-mode. |
| `diagnose ip router pim-dm all` | All debugging. |
| `diagnose ip router pim-dm context` | VF-VRF context debugging. |
| `diagnose ip router pim-dm decode` | Message decode debugging. |
| `diagnose ip router pim-dm encode` | Message encode debugging. |
| `diagnose ip router pim-dm fsm` | FSM debugging. |
| `diagnose ip router pim-dm level` | Debug level. |
| `diagnose ip router pim-dm level critical` | Critical level. |
| `diagnose ip router pim-dm level error` | Error level. |
| `diagnose ip router pim-dm level info` | Information level. |
| `diagnose ip router pim-dm level none` | None level. |
| `diagnose ip router pim-dm level warn` | Warning level. |
| `diagnose ip router pim-dm mrt` | Multicast-route-table debugging. |
| `diagnose ip router pim-dm nexthop` | Nexthop debugging. |
| `diagnose ip router pim-dm nsm` | NSM interaction debugging. |
| `diagnose ip router pim-dm show` | Show status of PIM dense-mode debugging. |
| `diagnose ip router pim-dm vif` | Multicast VI debugging. |
| `diagnose ip router pim-sm` | PIM sparse-mode. |
| `diagnose ip router pim-sm all` | All debugging. |
| `diagnose ip router pim-sm events` | Events debugging. |
| `diagnose ip router pim-sm level` | Debug level. |
| `diagnose ip router pim-sm level critical` | Critical level. |
| `diagnose ip router pim-sm level error` | Error level. |
| `diagnose ip router pim-sm level info` | Information level. |
| `diagnose ip router pim-sm level none` | None level. |
| `diagnose ip router pim-sm level warn` | Warning level. |
| `diagnose ip router pim-sm mfc` | MFC debugging. |
| `diagnose ip router pim-sm mib` | MIB debugging. |
| `diagnose ip router pim-sm nexthop` | Nexthop debugging. |
| `diagnose ip router pim-sm nsm` | NSM debugging. |
| `diagnose ip router pim-sm packet` | Packet debugging. |
| `diagnose ip router pim-sm packet all` | All packet debugging. |
| `diagnose ip router pim-sm packet in` | Incoming packet debugging. |
| `diagnose ip router pim-sm packet out` | Outgoing packet debugging. |
| `diagnose ip router pim-sm show` | Show status of PIM sparse-mode debugging. |
| `diagnose ip router pim-sm state` | State debugging. |
| `diagnose ip router pim-sm timer` | Timer debugging. |
| `diagnose ip router pim-sm timer all` | All timer debugging. |
| `diagnose ip router pim-sm timer assert` | Assert timer debugging. |
| `diagnose ip router pim-sm timer assert all` | All assert timers. |
| `diagnose ip router pim-sm timer assert at` | Assert timer. |
| `diagnose ip router pim-sm timer bsr` | BSR timer debugging. |
| `diagnose ip router pim-sm timer bsr all` | All BSR timers. |
| `diagnose ip router pim-sm timer bsr bst` | Bootstrap timer. |
| `diagnose ip router pim-sm timer bsr crp` | Candidate-RP timer. |
| `diagnose ip router pim-sm timer hello` | Hello timer debugging. |
| `diagnose ip router pim-sm timer hello all` | All hello-related timers. |
| `diagnose ip router pim-sm timer hello ht` | Hello timer. |
| `diagnose ip router pim-sm timer hello nlt` | Neighbor liveliness timer. |
| `diagnose ip router pim-sm timer hello tht` | Triggered hello timer. |
| `diagnose ip router pim-sm timer joinprune` | Join prune timer debugging. |
| `diagnose ip router pim-sm timer joinprune all` | All join prune timers. |
| `diagnose ip router pim-sm timer joinprune et` | Expiry timer. |
| `diagnose ip router pim-sm timer joinprune jt` | Join prune timer. |
| `diagnose ip router pim-sm timer joinprune kat` | Keep alive timer. |
| `diagnose ip router pim-sm timer joinprune ot` | Override timer. |
| `diagnose ip router pim-sm timer joinprune ppt` | Prune pending timer. |
| `diagnose ip router pim-sm timer register` | Register timer debugging. |
| `diagnose ip router pim-sm timer register all` | All register timers. |
| `diagnose ip router pim-sm timer register rst` | Register stop timer. |
| `diagnose ip router rip` | RIP protocol. |
| `diagnose ip router rip all` | Enable all debugging. |
| `diagnose ip router rip events` | RIP events. |
| `diagnose ip router rip level` | Debug level. |
| `diagnose ip router rip level critical` | Critical level. |
| `diagnose ip router rip level error` | Error level. |
| `diagnose ip router rip level info` | Information level. |
| `diagnose ip router rip level none` | None level. |
| `diagnose ip router rip level warn` | Warning level. |
| `diagnose ip router rip nsm` | RIP NSM interface |
| `diagnose ip router rip packet` | RIP packets |
| `diagnose ip router rip show` | Show status of RIP debugging. |
| `diagnose ip router rpki` | RPKI debug. |
| `diagnose ip router rpki all` | Enable/disable all debugging. |
| `diagnose ip router rpki bump-table-ver` | Bump RPKI ROA table version. |
| `diagnose ip router rpki cmdb` | Enable/disable RPKI CMDB debug. |
| `diagnose ip router rpki events` | Enable/disable RPKI events debug. |
| `diagnose ip router rpki flush` | Flush RPKI ROA table. |
| `diagnose ip router rpki fsm` | Enable/disable RPKI finite state machine debug. |
| `diagnose ip router rpki internal` | Enable/disable RPKI internal debug. |
| `diagnose ip router rpki packet` | Enable/disable RPKI packets debug. |
| `diagnose ip router rpki show` | Show status of RPKI debug. |
| `diagnose ip router zl` | Set flag to make diag ip router commands persist after router restart. |
| `diagnose ip router zl disable` | Debug events/level will reset to default after router restart. |
| `diagnose ip router zl enable` | Newly enabled debug events/level will persist after router restart. |
| `diagnose ip router zl show` | Show whether flag is set. |
| `diagnose ip rtcache` | Routing cache. |
| `diagnose ip rtcache list` | List routing cache. |
| `diagnose ip rtcache stats` | Get routing cache statistics. |
| `diagnose ip tcp` | TCP sockets. |
| `diagnose ip tcp list` | List TCP sockets. |
| `diagnose ip udp` | UDP sockets. |
| `diagnose ip udp list` | List UDP sockets. |

## diagnose ips

| Syntax | Description |
|---|---|
| `diagnose ips anomaly` | IPS anomaly. |
| `diagnose ips anomaly clear` | Clear anomaly meters. |
| `diagnose ips anomaly config` | List DoS-sensor. |
| `diagnose ips anomaly filter` | List anomaly with filters. |
| `diagnose ips anomaly filter clear` | Clear anomaly filter. |
| `diagnose ips anomaly filter freq <xx>` | frequency |
| `diagnose ips anomaly filter id <xx>` | Anomaly ID. |
| `diagnose ips anomaly filter ip <xxx.xxx.xxx.xxx> <xxx.xxx.xxx.xxx>` | IP and subnet mask. |
| `diagnose ips anomaly filter pps <xx>` | pps |
| `diagnose ips anomaly list` | List anomaly meters. |
| `diagnose ips anomaly status` | List anomaly status. |
| `diagnose ips anomaly6` | IPS6 anomaly. |
| `diagnose ips anomaly6 clear` | Clear anomaly meters. |
| `diagnose ips anomaly6 config` | List DoS-sensor. |
| `diagnose ips anomaly6 filter` | List anomaly with filters. |
| `diagnose ips anomaly6 filter clear` | Clear anomaly filter. |
| `diagnose ips anomaly6 filter freq <xx>` | frequency |
| `diagnose ips anomaly6 filter id <xx>` | Anomaly ID. |
| `diagnose ips anomaly6 filter ip <xxxx:xxxx:xxxx:xxxx:xxxx:xxxx:xxxx:xxxx/xxx>` | IP and subnet mask. |
| `diagnose ips anomaly6 filter pps <xx>` | pps |
| `diagnose ips anomaly6 list` | List anomaly meters. |
| `diagnose ips anomaly6 status` | List anomaly status. |
| `diagnose ips av avengine` | Diagnose commands for AV engine. |
| `diagnose ips av avengine bypass-disable` | Disable AV engine scan bypass. |
| `diagnose ips av avengine bypass-enable` | Enable AV engine scan bypass. |
| `diagnose ips av avengine run-diagnose <command>` | Run AV engine diagnose commands. |
| `diagnose ips av cache clear` | clear |
| `diagnose ips av cache delete <ID>` | delete |
| `diagnose ips av cache list` | list |
| `diagnose ips av cache set-age <ID> <age>` | set-age |
| `diagnose ips av cache status` | status |
| `diagnose ips av mode hybrid` | Flow-based AV scan mode. |
| `diagnose ips av mode show` | Show status of hybrid scan mode. |
| `diagnose ips av query` |  |
| `diagnose ips av query stats` | stats |
| `diagnose ips av query stats-clear` | stats-clear |
| `diagnose ips av stats` | AntiVirus statistics. |
| `diagnose ips av stats clear` | Clear AntiVirus statistics. |
| `diagnose ips av stats show` | Show AntiVirus statistics. |
| `diagnose ips av timeout` | Flowav timeout. |
| `diagnose ips av timeout set <Integer>` | Set av timeout for diagnosis. |
| `diagnose ips av timeout show` | Show current timeout. |
| `diagnose ips config disable log-verbose` | log-verbose |
| `diagnose ips config enable log-verbose` | log-verbose |
| `diagnose ips dac clear <age>` | clear |
| `diagnose ips dac info` | info |
| `diagnose ips debug disable all` | all |
| `diagnose ips debug disable av` | av |
| `diagnose ips debug disable content` | content |
| `diagnose ips debug disable content_detail` | content_detail |
| `diagnose ips debug disable dac` | dac |
| `diagnose ips debug disable detect` | detect |
| `diagnose ips debug disable diameter` | diameter |
| `diagnose ips debug disable dissector` | dissector |
| `diagnose ips debug disable dns` | dns |
| `diagnose ips debug disable error` | error |
| `diagnose ips debug disable http` | http |
| `diagnose ips debug disable im` | im |
| `diagnose ips debug disable init` | init |
| `diagnose ips debug disable ipsa` | ipsa |
| `diagnose ips debug disable log` | log |
| `diagnose ips debug disable mail` | mail |
| `diagnose ips debug disable mime` | mime |
| `diagnose ips debug disable p2p` | p2p |
| `diagnose ips debug disable packet` | packet |
| `diagnose ips debug disable packet_detail` | packet_detail |
| `diagnose ips debug disable packet_dump` | packet_dump |
| `diagnose ips debug disable parse` | parse |
| `diagnose ips debug disable proxy` | proxy |
| `diagnose ips debug disable quic` | quic |
| `diagnose ips debug disable rpc` | rpc |
| `diagnose ips debug disable sctp` | sctp |
| `diagnose ips debug disable session` | session |
| `diagnose ips debug disable smb` | smb |
| `diagnose ips debug disable ssh` | ssh |
| `diagnose ips debug disable ssl` | ssl |
| `diagnose ips debug disable state` | state |
| `diagnose ips debug disable tcp` | tcp |
| `diagnose ips debug disable timeout` | timeout |
| `diagnose ips debug disable urlfilter` | urlfilter |
| `diagnose ips debug disable voip` | voip |
| `diagnose ips debug disable warn` | warn |
| `diagnose ips debug enable` |  |
| `diagnose ips debug enable all` | all |
| `diagnose ips debug enable av` | av |
| `diagnose ips debug enable content` | content |
| `diagnose ips debug enable content_detail` | content_detail |
| `diagnose ips debug enable dac` | dac |
| `diagnose ips debug enable detect` | detect |
| `diagnose ips debug enable diameter` | diameter |
| `diagnose ips debug enable dissector` | dissector |
| `diagnose ips debug enable dns` | dns |
| `diagnose ips debug enable error` | error |
| `diagnose ips debug enable http` | http |
| `diagnose ips debug enable im` | im |
| `diagnose ips debug enable init` | init |
| `diagnose ips debug enable ipsa` | ipsa |
| `diagnose ips debug enable log` | log |
| `diagnose ips debug enable mail` | mail |
| `diagnose ips debug enable mime` | mime |
| `diagnose ips debug enable ml` | ml |
| `diagnose ips debug enable p2p` | p2p |
| `diagnose ips debug enable packet` | packet |
| `diagnose ips debug enable packet_detail` | packet_detail |
| `diagnose ips debug enable packet_dump` | packet_dump |
| `diagnose ips debug enable parse` | parse |
| `diagnose ips debug enable proxy` | proxy |
| `diagnose ips debug enable quic` | quic |
| `diagnose ips debug enable rpc` | rpc |
| `diagnose ips debug enable scada` | scada |
| `diagnose ips debug enable sctp` | sctp |
| `diagnose ips debug enable session` | session |
| `diagnose ips debug enable smb` | smb |
| `diagnose ips debug enable ssh` | ssh |
| `diagnose ips debug enable ssl` | ssl |
| `diagnose ips debug enable state` | state |
| `diagnose ips debug enable tcp` | tcp |
| `diagnose ips debug enable timeout` | timeout |
| `diagnose ips debug enable urlfilter` | urlfilter |
| `diagnose ips debug enable voip` | voip |
| `diagnose ips debug enable warn` | warn |
| `diagnose ips debug level` |  |
| `diagnose ips debug level reset` | reset |
| `diagnose ips debug level save` | save |
| `diagnose ips debug status` |  |
| `diagnose ips debug status show` | show |
| `diagnose ips debug timelimit` |  |
| `diagnose ips debug timelimit set <seconds>` | set |
| `diagnose ips debug timers status` | status |
| `diagnose ips dissector bypass <reset \| enable \| disable> <dissector>` | bypass |
| `diagnose ips dissector dump` | dump |
| `diagnose ips dissector list` | list |
| `diagnose ips dissector statistics <show \| reset> <dissector>` | statistics |
| `diagnose ips dissector status` | status |
| `diagnose ips domain_stats clear` | clear |
| `diagnose ips domain_stats status` | status |
| `diagnose ips filter clear` | clear |
| `diagnose ips filter process_id <process id>` | process_id |
| `diagnose ips filter set <bpf filter>` | set |
| `diagnose ips filter status` | status |
| `diagnose ips filter timelimit <seconds>` | timelimit |
| `diagnose ips global rule` | Rule file operation. |
| `diagnose ips global rule reload` | Reload rule file. |
| `diagnose ips gtp clear [vdom]` | clear |
| `diagnose ips gtp stats [vdom]` | stats |
| `diagnose ips gtp stats-clear` | stats-clear |
| `diagnose ips ipsa info` | info |
| `diagnose ips ipsa read-ridmap` | read-ridmap |
| `diagnose ips l2ips` | Layer 2 IPS information. |
| `diagnose ips l2ips stats` | Statistics. |
| `diagnose ips memory compact` | compact |
| `diagnose ips memory profiling <enable/disable/dump>` | profiling |
| `diagnose ips memory status` | status |
| `diagnose ips memory track <enable/disable/clear>` | track |
| `diagnose ips memory track-glibc <status/enable/disable/dump>` | track-glibc |
| `diagnose ips memory track-pool <size MB>` | track-pool |
| `diagnose ips memory track-print <record count>` | track-print |
| `diagnose ips memory track-size <min size> <max size>` | track-size |
| `diagnose ips packet clear` | clear |
| `diagnose ips packet status` | status |
| `diagnose ips pme debug disable` | disable |
| `diagnose ips pme debug enable` | enable |
| `diagnose ips pme debug orphan-packet-stats` | orphan-packet-stats |
| `diagnose ips pme debug status` | status |
| `diagnose ips pme debug verbose` | verbose |
| `diagnose ips pme detail` |  |
| `diagnose ips pme detail addr` | addr |
| `diagnose ips pme detail all` | all |
| `diagnose ips pme detail auth` | auth |
| `diagnose ips pme detail def_port` | def_port |
| `diagnose ips pme detail intf` | intf |
| `diagnose ips pme detail isdb` | isdb |
| `diagnose ips pme detail none` | none |
| `diagnose ips pme detail sched` | sched |
| `diagnose ips pme detail service` | service |
| `diagnose ips pme dynamic-address list [vdom]` | list |
| `diagnose ips pme fabric-address list [vdom]` | list |
| `diagnose ips pme policy clear-stats [vdom] [polid]` | clear-stats |
| `diagnose ips pme policy def_port` | def_port |
| `diagnose ips pme policy list` | list |
| `diagnose ips pme policy stats` | stats |
| `diagnose ips raw` | Raw socket. |
| `diagnose ips raw clear` | Clear status. |
| `diagnose ips raw status` | Show status. |
| `diagnose ips session clear [vdom]` | clear |
| `diagnose ips session content` | content |
| `diagnose ips session list <by-mem \| dissector> <number> \| <dissector>` | list |
| `diagnose ips session performance` | performance |
| `diagnose ips session status` | status |
| `diagnose ips share clear <pool>` | clear |
| `diagnose ips share list <pool>` | list |
| `diagnose ips share pool` | pool |
| `diagnose ips share stats <pool>` | stats |
| `diagnose ips share stats-clear <pool>` | stats-clear |
| `diagnose ips shmopts disable` | disable |
| `diagnose ips shmopts list` | list |
| `diagnose ips shmopts reset` | reset |
| `diagnose ips shmopts status` | status |
| `diagnose ips signature cycle <top N>` | cycle |
| `diagnose ips signature hit <top N>` | hit |
| `diagnose ips signature on-hold-app <vdom> <app id>` | on-hold-app |
| `diagnose ips signature status <severity mask>` | status |
| `diagnose ips ssl bypass <enable \| disable>` | bypass |
| `diagnose ips ssl cc-alg <bic\|cubic>` | cc-alg |
| `diagnose ips ssl ciphers` | ciphers |
| `diagnose ips ssl clear` | clear |
| `diagnose ips ssl debug <none\|err\|warn\|info\|dbg\|noise>` | debug |
| `diagnose ips ssl debug-status` | debug-status |
| `diagnose ips ssl noscan <enable \| disable>` | noscan |
| `diagnose ips ssl status` | status |
| `diagnose ips tcp clear` | clear |
| `diagnose ips tcp stats` | stats |
| `diagnose ips test` |  |
| `diagnose ips test cmd <cmd1;cmd2;cmd3>` | cmd |
| `diagnose ips urlfilter clear` | clear |
| `diagnose ips urlfilter status` | status |
| `diagnose ips vpatch fmwp-enable-all` | fmwp-enable-all |
| `diagnose ips vpatch fmwp-reset` | fmwp-reset |
| `diagnose ips vpatch fmwp-status` | fmwp-status |
| `diagnose ips vpatch ot-status` | ot-status |
| `diagnose ips vpatch query <device> <MAC>,<IP>` | query |

## diagnose ipv6

| Syntax | Description |
|---|---|
| `diagnose ipv6 address` | IPv6 addresses. |
| `diagnose ipv6 address add <intf-name> <xxxx:xxxx:xxxx:xxxx:xxxx:xxxx:xxxx:xxxx/xxx>` | Add IPv6 address. |
| `diagnose ipv6 address anycast` | Add IPv6 anycast address. |
| `diagnose ipv6 address delete <intf-name> <xxxx:xxxx:xxxx:xxxx:xxxx:xxxx:xxxx:xxxx/xxx>` | Delete IPv6 address. |
| `diagnose ipv6 address list` | List IPv6 addresses. |
| `diagnose ipv6 address multicast <intf-name> <xxxx:xxxx:xxxx:xxxx:xxxx:xxxx:xxxx:xxxx/xxx>` | Add IPv6 multicast address. |
| `diagnose ipv6 devconf` | IPv6 device config. |
| `diagnose ipv6 devconf accept-dad <0, 1 or 2>` | IPv6 Duplicate Address Detection. |
| `diagnose ipv6 devconf disable_ipv6 <0 or 1>` | Disable/enable IPv6 operation. |
| `diagnose ipv6 gre-tunnel` | tunnels |
| `diagnose ipv6 gre-tunnel flush` | Flush GRE tunnels. |
| `diagnose ipv6 gre-tunnel list` | Show GRE tunnels. |
| `diagnose ipv6 ipv6-tunnel` | tunnels |
| `diagnose ipv6 ipv6-tunnel flush` | Flush tunnels. |
| `diagnose ipv6 ipv6-tunnel list` | Show tunnels. |
| `diagnose ipv6 multicast` | Multicast information. |
| `diagnose ipv6 multicast mfc-flush` | Flush multicast routes. |
| `diagnose ipv6 multicast mroute` | Multicast FIB. |
| `diagnose ipv6 multicast status` | Multicast status. |
| `diagnose ipv6 multicast vif` | Multicast VIF device info. |
| `diagnose ipv6 neighbor-cache` | IPv6 neighbor-cache table. |
| `diagnose ipv6 neighbor-cache add <intf-name> <xxxx:xxxx:xxxx:xxxx:xxxx:xxxx:xxxx:xxxx>` | Add an IPv6 neighbor cache entry. |
| `diagnose ipv6 neighbor-cache delete <intf-name> <xxxx:xxxx:xxxx:xxxx:xxxx:xxxx:xxxx:xxxx>` | Delete an IPv6 neighbor cache entry. |
| `diagnose ipv6 neighbor-cache flush <intf-name>` | Flush IPv6 neighbor cache table. |
| `diagnose ipv6 neighbor-cache list` | Show IPv6 neighbor cache table. |
| `diagnose ipv6 pneighbor` | IPv6 proxy neighbor table. |
| `diagnose ipv6 pneighbor list` | Show IPv6 proxy neighbor table. |
| `diagnose ipv6 proute` | IPv6 policy routing. |
| `diagnose ipv6 proute match <xxxx:xxxx:xxxx:xxxx:xxxx:xxxx:xxxx:xxxx>` | Match IPv6 route to policy routes. |
| `diagnose ipv6 route` | IPv6 routing table. |
| `diagnose ipv6 route list` | List IPv6 routing table. |
| `diagnose ipv6 router ospf` | OSPFv3 protocol. |
| `diagnose ipv6 router ospf all` | All OSPFv3 debug. |
| `diagnose ipv6 router ospf events` | OSPFv3 events. |
| `diagnose ipv6 router ospf ifsm` | OSPFv3 Interface State Machine. |
| `diagnose ipv6 router ospf level` | Debug level. |
| `diagnose ipv6 router ospf level critical` | Critical level. |
| `diagnose ipv6 router ospf level error` | Error level. |
| `diagnose ipv6 router ospf level info` | Information level. |
| `diagnose ipv6 router ospf level none` | None level. |
| `diagnose ipv6 router ospf level warn` | Warning level. |
| `diagnose ipv6 router ospf lsa` | OSPFv3 Link State Advertisement. |
| `diagnose ipv6 router ospf nfsm` | OSPFv3 Neighbor State Machine. |
| `diagnose ipv6 router ospf nsm` | OSPFv3 NSM information. |
| `diagnose ipv6 router ospf packet` | OSPFv3 packets. |
| `diagnose ipv6 router ospf route` | OSPFv3 route information. |
| `diagnose ipv6 router ospf show` | Show status of OSPFv3 debugging. |
| `diagnose ipv6 router pim-sm` | PIM sparse-mode. |
| `diagnose ipv6 router pim-sm all` | All debugging. |
| `diagnose ipv6 router pim-sm events` | Events debugging. |
| `diagnose ipv6 router pim-sm level` | Debug level. |
| `diagnose ipv6 router pim-sm level critical` | Critical level. |
| `diagnose ipv6 router pim-sm level error` | Error level. |
| `diagnose ipv6 router pim-sm level info` | Information level. |
| `diagnose ipv6 router pim-sm level none` | None level. |
| `diagnose ipv6 router pim-sm level warn` | Warning level. |
| `diagnose ipv6 router pim-sm mfc` | MFC debugging. |
| `diagnose ipv6 router pim-sm mib` | MIB debugging. |
| `diagnose ipv6 router pim-sm nexthop` | Nexthop debugging. |
| `diagnose ipv6 router pim-sm nsm` | NSM debugging. |
| `diagnose ipv6 router pim-sm packet` | Packet debugging. |
| `diagnose ipv6 router pim-sm packet all` | All packet debugging. |
| `diagnose ipv6 router pim-sm packet in` | Incoming packet debugging. |
| `diagnose ipv6 router pim-sm packet out` | Outgoing packet debugging. |
| `diagnose ipv6 router pim-sm show` | Show status of PIM sparse-mode debugging. |
| `diagnose ipv6 router pim-sm state` | State debugging. |
| `diagnose ipv6 router pim-sm timer` | Timer debugging. |
| `diagnose ipv6 router pim-sm timer all` | All timer debugging. |
| `diagnose ipv6 router pim-sm timer assert` | Assert timer debugging. |
| `diagnose ipv6 router pim-sm timer assert all` | All assert timers. |
| `diagnose ipv6 router pim-sm timer assert at` | Assert timer. |
| `diagnose ipv6 router pim-sm timer bsr` | BSR timer debugging. |
| `diagnose ipv6 router pim-sm timer bsr all` | All BSR timers. |
| `diagnose ipv6 router pim-sm timer bsr bst` | Bootstrap timer. |
| `diagnose ipv6 router pim-sm timer bsr crp` | Candidate-RP timer. |
| `diagnose ipv6 router pim-sm timer hello` | Hello timer debugging. |
| `diagnose ipv6 router pim-sm timer hello all` | All hello-related timers. |
| `diagnose ipv6 router pim-sm timer hello ht` | Hello timer. |
| `diagnose ipv6 router pim-sm timer hello nlt` | Neighbor liveliness timer. |
| `diagnose ipv6 router pim-sm timer hello tht` | Triggered hello timer. |
| `diagnose ipv6 router pim-sm timer joinprune` | Join prune timer debugging. |
| `diagnose ipv6 router pim-sm timer joinprune all` | All join prune timers. |
| `diagnose ipv6 router pim-sm timer joinprune et` | Expiry timer. |
| `diagnose ipv6 router pim-sm timer joinprune jt` | Join prune timer. |
| `diagnose ipv6 router pim-sm timer joinprune kat` | Keep alive timer. |
| `diagnose ipv6 router pim-sm timer joinprune ot` | Override timer. |
| `diagnose ipv6 router pim-sm timer joinprune ppt` | Prune pending timer. |
| `diagnose ipv6 router pim-sm timer register` | Register timer debugging. |
| `diagnose ipv6 router pim-sm timer register all` | All register timers. |
| `diagnose ipv6 router pim-sm timer register rst` | Register stop timer. |
| `diagnose ipv6 router rip` | RIPng protocol. |
| `diagnose ipv6 router rip all` | Enable all debugging. |
| `diagnose ipv6 router rip events` | RIPng events. |
| `diagnose ipv6 router rip level` | Debug level. |
| `diagnose ipv6 router rip level critical` | Critical level. |
| `diagnose ipv6 router rip level error` | Error level. |
| `diagnose ipv6 router rip level info` | Information level. |
| `diagnose ipv6 router rip level none` | None level. |
| `diagnose ipv6 router rip level warn` | Warning level. |
| `diagnose ipv6 router rip nsm` | RIPng NSM interface |
| `diagnose ipv6 router rip packet` | RIPng packets |
| `diagnose ipv6 router rip show` | Show status of RIPng debugging. |
| `diagnose ipv6 router zl6` | Set flag to make diag ipv6 router commands persist after router restart. |
| `diagnose ipv6 router zl6 disable` | Debug events/level will reset to default after router restart. |
| `diagnose ipv6 router zl6 enable` | Newly enabled debug events/level will persist after router restart. |
| `diagnose ipv6 router zl6 show` | Show whether flag is set. |
| `diagnose ipv6 sit-tunnel` | tunnels |
| `diagnose ipv6 sit-tunnel flush` | Flush tunnels. |
| `diagnose ipv6 sit-tunnel list` | Show tunnels. |

## diagnose l2vpn

| Syntax | Description |
|---|---|
| `diagnose l2vpn evpn all` | Enable/disable all EVPN debugging. |
| `diagnose l2vpn evpn cmdb` | Enable/disable EVPN CMDB debugging. |
| `diagnose l2vpn evpn events` | Enable/disable EVPN events debugging. |
| `diagnose l2vpn evpn fdb` | Enable/disable EVPN FDB debugging. |
| `diagnose l2vpn evpn flush` | Flush EVPN local IP or MAC tables. |
| `diagnose l2vpn evpn ha` | Enable/disable EVPN HA debugging. |
| `diagnose l2vpn evpn macip` | Enable/disable EVPN MAC/IP debugging. |
| `diagnose l2vpn evpn nl` | Enable/disable EVPN NETLINK debugging. |
| `diagnose l2vpn evpn resync` | Resync EVPN local MAC tables from switch FDB. |
| `diagnose l2vpn evpn show` | Show status of EVPN debugging. |
| `diagnose l2vpn evpn zebos` | Enable/disable EVPN ZebOS debugging. |

## diagnose lldp

| Syntax | Description |
|---|---|
| `diagnose lldp config` | Display LLDP configuration. |
| `diagnose lldp restart` | Restart the LLDP process |
| `diagnose lldp rx` | Link Layer Description Protocol (LLDP) Receiver diagnostics. |
| `diagnose lldp rx neighbor` | Display LLDP neighbors. |
| `diagnose lldp rx neighbor clear` | Clear the LLDP from all ports. |
| `diagnose lldp rx neighbor details` | Display details of each LLDP neighbor. |
| `diagnose lldp rx neighbor summary` | Display summary of each LLDP neighbor. |
| `diagnose lldp rx port` | Display summary information about each port with LLDP reception enabled. |
| `diagnose lldp rx port details` | Display details of the LLDP enabled ports. |
| `diagnose lldp rx port neighbor` | Display information about each LLDP neighbor for one or more ports. |
| `diagnose lldp rx port neighbor clear` | Clear the LLDP neighbor information for one or more ports. |
| `diagnose lldp rx port neighbor details` | Display details of each LLDP neighbor for one or more ports. |
| `diagnose lldp rx port neighbor summary` | Display summary of each LLDP neighbor for one or more ports. |
| `diagnose lldp rx port summary` | Display summary of the LLDP enabled ports. |
| `diagnose lldp stats` | Display LLDP statistics. |
| `diagnose lldp stats config` | Display LLDP statistics for the configuration handling process. |
| `diagnose lldp stats crash` | Display LLDP statistics for the crash log generating process. |
| `diagnose lldp stats manager` | Display LLDP statistics for the manager process. |
| `diagnose lldp stats rxtx` | Display LLDP statistics for the receiving and transmission process. |
| `diagnose lldp tx` | Link Layer Description Protocol (LLDP) Transmission diagnostics. |
| `diagnose lldp tx port` | Link Layer Description Protocol (LLDP) Port diagnostics. |
| `diagnose lldp tx port details` | Display details of the LLDP transmission ports. |
| `diagnose lldp tx port summary` | Display summary of the LLDP transmission ports. |

## diagnose log

| Syntax | Description |
|---|---|
| `diagnose log alertmail` | alertmail |
| `diagnose log alertmail authcode <recipient>` | Send a test authentication code. |
| `diagnose log alertmail test <level> <number>` | Send a test alert mail. |
| `diagnose log background-scandisk-set-duration` | background-scandisk-set-duration |
| `diagnose log background-scandisk-test` | background-scandisk-test |
| `diagnose log check-empty` | check-empty |
| `diagnose log clear-kernel-stats` | Clear logging statistics. |
| `diagnose log dummy-log` | dummy-log |
| `diagnose log dummy-log fill` | Fill up log disk with dummy logs. |
| `diagnose log dummy-log remove` | Remove dummy logs from log disk. |
| `diagnose log field-enum` | field-enum |
| `diagnose log field-list` | field-list |
| `diagnose log kernel-stats` | Query logging statistics. |
| `diagnose log severity` | severity |
| `diagnose log show` | Display the contents of a log file. |
| `diagnose log stress-test` | stress-test |
| `diagnose log sub-category` | sub-category |
| `diagnose log test` | Test miglog. |
| `diagnose log test-text` | Test miglog. |
| `diagnose log wireless-controller` | Test wireless event log. |

## diagnose lpmd

| Syntax | Description |
|---|---|
| `diagnose lpmd debug` | set and show debug flags |
| `diagnose lpmd debug query` | Query kernel route entry. |
| `diagnose lpmd debug set` | set debug flags : ERROR, INFO, DEBUG |
| `diagnose lpmd debug show` | Show current debug level. |

## diagnose netlink

| Syntax | Description |
|---|---|
| `diagnose netlink aggregate` | 802.3ad link aggregation |
| `diagnose netlink aggregate list` | list of 802.3ad link aggregation interfaces |
| `diagnose netlink aggregate list-active <name>` | list active 802.3ad link aggregation interfaces |
| `diagnose netlink aggregate name <name> <action>` | details of a specific 802.3ad link aggregate |
| `diagnose netlink aggregate port` | determine which physical port a packet will exit on |
| `diagnose netlink backlog` | UDP sockets. |
| `diagnose netlink backlog get` | Show backlog. |
| `diagnose netlink backlog set <backlog>` | Backlog. |
| `diagnose netlink brctl` | brctl |
| `diagnose netlink brctl domain <name> <id>` | domain |
| `diagnose netlink brctl list` | list |
| `diagnose netlink brctl name <type> <name>` | name |
| `diagnose netlink device` | devices |
| `diagnose netlink device list` | List devices. |
| `diagnose netlink dstmac` | Destination MAC substitution. |
| `diagnose netlink dstmac flush` | flush |
| `diagnose netlink dstmac list [name]` | list |
| `diagnose netlink interface` | Network interfaces. |
| `diagnose netlink interface clear` | Clear interface counters. |
| `diagnose netlink interface list` | List interfaces. |
| `diagnose netlink interface packet-rate` | Show send/receive rate of interfaces. |
| `diagnose netlink interface speed-test <intf-name> <mode>` | Execute speed-test on the interface. |
| `diagnose netlink interface speed-test-result <test-id>` | Get speed-test result for a specific test ID. |
| `diagnose netlink interface speed-test-result-clear` | Remove speed test results from disk. |
| `diagnose netlink interface speed-test-shaping-reset <intf-name>` | Reset speed-test interface shaping. |
| `diagnose netlink interface speed-test-tunnel <ipsec-phase1-interface> <all \| a tunnel name>` | Request speed-test on tunnels' underlay interfaces. |
| `diagnose netlink intf-class` | Network interface class. |
| `diagnose netlink intf-class list <string>` | list |
| `diagnose netlink intf-qdisc` | Network interface qdisc. |
| `diagnose netlink intf-qdisc list <string>` | list |
| `diagnose netlink qlen` | Interface queue length. |
| `diagnose netlink qlen get <intf-name>` | Get queue length. |
| `diagnose netlink qlen set <intf-name> <len_integer>` | Queue length. |
| `diagnose netlink redundant` | redundant interfaces |
| `diagnose netlink redundant list` | list of redundant interfaces |
| `diagnose netlink redundant name <name>` | details of a specific redundant interface |

## diagnose nodejs

| Syntax | Description |
|---|---|
| `diagnose nodejs health-check` | Node.JS health check commands. |
| `diagnose nodejs health-check ping` | Send HTTP request to Node.JS, and check if Node.JS can handle HTTP request. |
| `diagnose nodejs logs` | Show/List Node.JS debug log. |
| `diagnose nodejs logs list` | List all of the Node.JS debug log files. |
| `diagnose nodejs logs show <log sequence number>` | Show one of the Node.JS debug logs files. Use log sequence number as an argument. |
| `diagnose nodejs logs show-all` | Show all of the Node.JS debug log files. |
| `diagnose nodejs performance` | Performance testing for Node.js. |
| `diagnose nodejs performance mass-ztna-event-logs` | Generate thousands of ZTNA tag update events. |
| `diagnose nodejs process` | Actions to Node.JS process. |
| `diagnose nodejs process restart` | Send SIGKILL and restart Node.JS. |

## diagnose npd

| Syntax | Description |
|---|---|
| `diagnose npd debug` | set and show debug flags |
| `diagnose npd debug set` | set debug flags : clear, trace, schedule, neigh, policy, ple, reg, fle, all |
| `diagnose npd debug show` | Show current debug level. |
| `diagnose npd policy` | Policy related CMD. |
| `diagnose npd policy dump <4/6> <policy type> <policy index>` | List NPD policy. syntax : 4\|6 [policy type] [policy index] |
| `diagnose npd policy flush` | Flush NPD policy. |
| `diagnose npd policy sync` | Sync NPD policy with FOS. |
| `diagnose npd stats` | List NPD Statistics. |

## diagnose npu

| Syntax | Description |
|---|---|
| `diagnose npu np6` | Network Processor version 6 |
| `diagnose npu np6 anomaly-drop <dev_id>` | Show non-zero L3/L4 anomaly check drop counters. |
| `diagnose npu np6 anomaly-drop-all <dev_id>` | Show all L3/L4 anomaly check drop counters. |
| `diagnose npu np6 cwp-frame-chk-act <ether-II-act> <802.3-act> <frame-len-error-act>` | Set CAPWAP frame check actions. |
| `diagnose npu np6 dce <dev_id>` | Show non-zero subengine drop counters. |
| `diagnose npu np6 dce-all <dev_id>` | Show all subengine drop counters. |
| `diagnose npu np6 debug-console` | Access debug console |
| `diagnose npu np6 eeprom-read <dev_id>` | Read NP6 EEPROM |
| `diagnose npu np6 fastpath` | Configure fastpath |
| `diagnose npu np6 fastpath disable <dev_id>` | Disable fastpath |
| `diagnose npu np6 fastpath enable <dev_id>` | Enable fastpath |
| `diagnose npu np6 gige-port-stats <intf_name>` | Show GIGE PORT MIBs counters |
| `diagnose npu np6 gige-port-stats-clear <intf_name>` | Clear GIGE PORT MIBs counters |
| `diagnose npu np6 gmac-stats-clear <dev_id>` | Clear GMAC MIBS counters |
| `diagnose npu np6 hardware-cap <dev_id>` | Show hardware capability defintions |
| `diagnose npu np6 hbq-stats` | Show NP6 HBQ stats |
| `diagnose npu np6 hbq-stats all` | Show all NP6 HBQ stats in all CPUs |
| `diagnose npu np6 hbq-stats np <dev_id>` | Show NP6 HBQ stats |
| `diagnose npu np6 hbq-stats-clear` | Clear NP6 HBQ stats |
| `diagnose npu np6 hbq-stats-clear all` | Clear all NP6 HBQ stats in all CPUs |
| `diagnose npu np6 hbq-stats-clear np <dev_id>` | Clear NP6 HBQ stats |
| `diagnose npu np6 hpe <dev_id>` | Show HPE setting and host queue status counters. |
| `diagnose npu np6 hrx-drop <dev_id>` | Show non-zero host interface drop counters. |
| `diagnose npu np6 hrx-drop-all <dev_id>` | Show all host interface drop counters. |
| `diagnose npu np6 ipsec-stats` | Show IPsec offloading statistics |
| `diagnose npu np6 ipsec-stats-clear` | Clear IPsec offloading statistics |
| `diagnose npu np6 monitor-hpe` | Monitor HPE setting and host queue status counters without packet dropping. |
| `diagnose npu np6 monitor-hpe disable <dev_id>` | Disable HPE monitor |
| `diagnose npu np6 monitor-hpe enable <dev_id>` | Enable HPE monitor |
| `diagnose npu np6 npu-feature` | Show NPU feature and status |
| `diagnose npu np6 pdq <dev_id>` | Show packet buffer queue counters |
| `diagnose npu np6 port-list` | Show port list |
| `diagnose npu np6 port-reset-phy <interface-name>` | Reset PHY of an interface. |
| `diagnose npu np6 portmod` | Show port group info. |
| `diagnose npu np6 register <dev_id>` | Show NP6 registers |
| `diagnose npu np6 session-stats <dev_id>` | Show session offloading statistics counters |
| `diagnose npu np6 session-stats-clear <dev_id>` | Clear sesssion offloading statistics counters |
| `diagnose npu np6 show-cwp-undersize-act` | Show CAPWAP undersize frame check actions. |
| `diagnose npu np6 sse-drift-summary` | Show SSE session drift summary. |
| `diagnose npu np6 sse-latch-debug <dev_id>` | Latch SSE debug |
| `diagnose npu np6 sse-purge-drift <dev_id> <time>` | Clean up idle sessions in SSE. |
| `diagnose npu np6 sse-register <dev_id>` | Show NP6 SSE registers |
| `diagnose npu np6 sse-stats <dev_id>` | Show hardware session statistics counters |
| `diagnose npu np6 sse-stats-clear <dev_id>` | Clear hardware session statistics counters |
| `diagnose npu np6 synproxy-stats` | Show synproxy statistics. |
| `diagnose npu np6 xaui-hash <interface> <proto> <src ip> <dest ip> <src port> <dst port>` | XAUI link hash. |
| `diagnose npu np6 xgmac-stats <dev_id>` | Show XGMAC MIBs counters |
| `diagnose npu np6 xgmac-stats-clear <dev_id>` | Clear XGMAC MIBS counters |
| `diagnose npu np6lite` | Network Processor version 6 Lite |
| `diagnose npu np6lite anomaly-drop <dev_id>` | Show non-zero L3/L4 anomaly check drop counters. |
| `diagnose npu np6lite dce <dev_id>` | Show non-zero subengine drop counters. |
| `diagnose npu np6lite fastpath` | Configure fastpath |
| `diagnose npu np6lite fastpath disable <dev_id>` | Disable fastpath |
| `diagnose npu np6lite fastpath enable <dev_id>` | Enable fastpath |
| `diagnose npu np6lite npu-feature` | Show NPU feature and status. |
| `diagnose npu np6lite port-list` | Show port list |
| `diagnose npu np6lite register <dev_id>` | Show NP6LITE registers. |
| `diagnose npu np6lite session <dev_id>` | Dump hardware session |
| `diagnose npu np6lite session-stats <dev_id>` | Show session offloading statistics counters |
| `diagnose npu np6lite sse-stats <dev_id>` | Show hardware session statistics counters |
| `diagnose npu np6xlite` | Network Processor version 6 XLite |
| `diagnose npu np6xlite anomaly-drop <dev_id>` | Show non-zero L3/L4 anomaly check drop counters. |
| `diagnose npu np6xlite dce <dev_id>` | Show non-zero subengine drop counters. |
| `diagnose npu np6xlite fastpath` | Configure fastpath |
| `diagnose npu np6xlite fastpath disable <dev_id>` | Disable fastpath |
| `diagnose npu np6xlite fastpath enable <dev_id>` | Enable fastpath |
| `diagnose npu np6xlite hpe <dev_id>` | Show HPE setting and host queue status counters. |
| `diagnose npu np6xlite ipsec-fragment` | Configure ipsec fragmentation type. |
| `diagnose npu np6xlite ipsec-fragment inner <dev_id>` | fragment the inner packet first. |
| `diagnose npu np6xlite ipsec-sa` | Dump IPSec SA |
| `diagnose npu np6xlite ipsec-sa ib <tunnel_index>` | Dump IPSec IB SA |
| `diagnose npu np6xlite ipsec-sa ob <tunnel_index>` | Dump IPSec OB SA |
| `diagnose npu np6xlite monitor-hpe` | Monitor HPE setting and host queue status counters without packet dropping. |
| `diagnose npu np6xlite monitor-hpe disable <dev_id>` | Disable HPE monitor |
| `diagnose npu np6xlite monitor-hpe enable <dev_id>` | Enable HPE monitor |
| `diagnose npu np6xlite mse-dump` | Dump MSE session |
| `diagnose npu np6xlite mse-dump summary <dev_id>` | Dump MSE session summary |
| `diagnose npu np6xlite mse-dump valid <dev_id>` | Dump valid MSE sessions |
| `diagnose npu np6xlite npu-feature` | Show NPU feature and status. |
| `diagnose npu np6xlite port-list` | Show port list |
| `diagnose npu np6xlite session-stats <dev_id>` | Show session offloading statistics counters |
| `diagnose npu np6xlite sse-stats <dev_id>` | Show hardware session statistics counters |
| `diagnose npu np7` | Network Processor version 7 |
| `diagnose npu np7 cgmac-stats <dev_id> <action>` | Show/clear CGMAC MIBs counters. |
| `diagnose npu np7 cmd` | Command counters |
| `diagnose npu np7 cmd all <dev_id> <action>` | Show/clear all command counters. |
| `diagnose npu np7 cmd dse <dev_id> <action>` | Show/clear DSE command counters. |
| `diagnose npu np7 cmd lpm-rlt <dev_id> <action>` | Show/clear LPM/RLT command counters. |
| `diagnose npu np7 cmd measure-rate <action>` | Enable/disable command rate measurement. |
| `diagnose npu np7 cmd mse <dev_id> <action>` | Show/clear MSE command counters. |
| `diagnose npu np7 cmd sse <dev_id> <action>` | Show/clear SSE command counters. |
| `diagnose npu np7 dce-dfr-drop <dev_id> <action>` | Show/clear DFR IHP drop counters. |
| `diagnose npu np7 dce-drop-all <dev_id> <action>` | Show/clear all drop counters. |
| `diagnose npu np7 dce-eif-drop <dev_id> <action>` | Show/clear EIF IHP drop counters. |
| `diagnose npu np7 dce-hif-drop <dev_id> <action>` | Show/clear HIF drop counters. |
| `diagnose npu np7 dce-htx-drop <dev_id> <action>` | Show/clear HTX IHP drop counters. |
| `diagnose npu np7 dce-ipsec-drop <dev_id> <action>` | Show/clear IPSec drop counters. |
| `diagnose npu np7 dce-ipti-drop <dev_id> <action>` | Show/clear IPTI IHP drop counters. |
| `diagnose npu np7 dce-l2p-drop <dev_id> <action>` | Show/clear L2P IHP drop counters. |
| `diagnose npu np7 dce-l2ti-drop <dev_id> <action>` | Show/clear L2TI IHP drop counters. |
| `diagnose npu np7 dce-mse-drop <dev_id> <action>` | Show/clear MSE drop counters. |
| `diagnose npu np7 dce-ple-drop <dev_id> <action>` | Show/clear PLE drop counters. |
| `diagnose npu np7 dce-sse-drop <dev_id> <action>` | Show/clear SSE drop counters. |
| `diagnose npu np7 dce-xhp-drop <dev_id> <action>` | Show/clear XHP IHP drop counters. |
| `diagnose npu np7 ddr-access` | Set DDR access of submodules. |
| `diagnose npu np7 ddr-access disable <dev_id>` | Disable DDR access. |
| `diagnose npu np7 ddr-access enable <dev_id>` | Enable DDR access. |
| `diagnose npu np7 ddr-info <dev_id>` | Show DDR size and debug information. |
| `diagnose npu np7 ddr-param-clear` | Clear customized DDR PHY parameters. |
| `diagnose npu np7 ddr-param-set <slew-rate> <ODI>` | Customize DDR PHY parameters. |
| `diagnose npu np7 ddr-phy-reg <dev_id>` | Read DDR PHY registers. |
| `diagnose npu np7 ddr-test <dev_id> <channel> <address> <size> <pattern-src> <pattern> <round>` | Launch DDR memory testing. |
| `diagnose npu np7 dsw-drop-all <dev_id> <action>` | Show/clear DSW drop counters. |
| `diagnose npu np7 dsw-drop-by-dst <dev_id> <action>` | Show/clear DSW drop counters by destination modules. |
| `diagnose npu np7 dsw-drop-by-src <dev_id> <action>` | Show/clear DSW drop counters by source modules. |
| `diagnose npu np7 dsw-egress-stats <dev_id> <action>` | Show/clear DSW egress counters. |
| `diagnose npu np7 dsw-ingress-stats <dev_id> <action>` | Show/clear DSW ingress counters. |
| `diagnose npu np7 dvlan-mode` | Set DVLAN mode. |
| `diagnose npu np7 dvlan-mode 802.1AD <dev-id>` | Set dvlan mode to 802.1AD |
| `diagnose npu np7 dvlan-mode 802.1Q <dev-id>` | Set dvlan mode to 802.1Q |
| `diagnose npu np7 dvlan-mode Disable <dev-id>` | Set dvlan mode to disable |
| `diagnose npu np7 dvlan-mode-list` | list DVLAN mode info |
| `diagnose npu np7 getreg <dev_id> <register name> <depth>` | Read NP7 registers. |
| `diagnose npu np7 gtp-stats <dev_id> <action>` | Show/clear NP7 GTP stats in CPU through the current NP. |
| `diagnose npu np7 gtp-stats-all <action>` | Show/clear all NP7 GTP stats in CPU through all the NP. |
| `diagnose npu np7 ha-sw-trap-blocking <action>` | Enable/disable "blocking" mode when installing software trap session upon failover (default = non-blocking). |
| `diagnose npu np7 hif-stats <dev_id> <action>` | Show/clear host queue counters. |
| `diagnose npu np7 hpe <dev_id>` | Show np7 hpe host queue packet type shaper status. |
| `diagnose npu np7 hrx-prio-que <action>` | Enable/disable HRX priority queue. |
| `diagnose npu np7 hrx-tcm-lookup <action>` | Enable/disable HRX TCAM lookup. |
| `diagnose npu np7 info` | Show chip information. |
| `diagnose npu np7 init-params` | Show driver initialization parameters. |
| `diagnose npu np7 intf-clear-err <intf-name>` | Clear interface error counters. |
| `diagnose npu np7 intf-clear-stats <intf-name>` | Clear interface statistics counters. |
| `diagnose npu np7 ipl` | ipl cmds |
| `diagnose npu np7 ipsec-sa` | NP7 IPSec SAs. |
| `diagnose npu np7 ipsec-stat` | NP7 IPSec stats. |
| `diagnose npu np7 listreg <register name> <depth>` | List NP7 registers. |
| `diagnose npu np7 listtbl <table type>` | Type List NP7 configuration tables.                                           string |
| `diagnose npu np7 mas <dev-id>` | Show DDR memory access module (MAS) information. |
| `diagnose npu np7 monitor-hpe` | Monitor HPE setting and host queue status counters without packet dropping. |
| `diagnose npu np7 monitor-hpe disable <dev_id>` | Disable monitor hpe |
| `diagnose npu np7 monitor-hpe enable <dev_id>` | Enable monitor hpe |
| `diagnose npu np7 msg` | Message counters |
| `diagnose npu np7 msg htab-rate <dev_id> <action>` | Show/clear hash table message rate. |
| `diagnose npu np7 msg htab-stats <dev_id> <action>` | Show/clear hash table message counters. |
| `diagnose npu np7 msg ipsec-rate <dev_id> <action>` | Show/clear IPSec message rate. |
| `diagnose npu np7 msg ipsec-stats <dev_id> <action>` | Show/clear IPSec message counters. |
| `diagnose npu np7 msg ipt-rate <dev_id> <action>` | Show/clear IP tunnel message rate. |
| `diagnose npu np7 msg ipt-stats <dev_id> <action>` | Show/clear IP tunnel message counters. |
| `diagnose npu np7 msg log <action>` | Enable/disable command rate measurement. |
| `diagnose npu np7 msg log-filter <src-module> <msg-code>` | Enable/disable command rate measurement. |
| `diagnose npu np7 msg measure-rate <action>` | Enable/disable command rate measurement. |
| `diagnose npu np7 msg mse-rate <dev_id> <action>` | Show/clear MSE message rate. |
| `diagnose npu np7 msg mse-stats <dev_id> <action>` | Show/clear MSE message counters. |
| `diagnose npu np7 msg msg-by-code <dev_id> <action>` | Show/clear message counters by message code. |
| `diagnose npu np7 msg msg-by-cpu <dev-id> <action>` | Show/clear message counters by CPU. |
| `diagnose npu np7 msg msg-by-mod <dev_id> <action>` | Show/clear message counters by source module. |
| `diagnose npu np7 msg msg-by-que <dev_id> <action>` | Show/clear message counters by RX queue. |
| `diagnose npu np7 msg spath-rate <dev_id> <action>` | Show/clear hyperscale message rate. |
| `diagnose npu np7 msg spath-stats <dev_id> <action>` | Show/clear hyperscale message counters. |
| `diagnose npu np7 msg sse-rate <dev_id> <action>` | Show/clear SSE message rate. |
| `diagnose npu np7 msg sse-stats <dev_id> <action>` | Show/clear SSE message counters. |
| `diagnose npu np7 msg summary <dev-id>` | Show summary of message counters. |
| `diagnose npu np7 msg tpe-tce-rate <dev_id> <action>` | Show/clear TPE/TCE message rate. |
| `diagnose npu np7 msg tpe-tce-stats <dev_id> <action>` | Show/clear TPC/TCE message counters. |
| `diagnose npu np7 msgq <dev-id>` | Show message queue configurations. |
| `diagnose npu np7 mswm` | Message Switch Module |
| `diagnose npu np7 mswm module-to-mswh <dev_id> <action>` | Show/clear module-to-MSWH counters. |
| `diagnose npu np7 mswm module-to-mswm <dev_id> <action>` | Show/clear module-to-MSWM counters. |
| `diagnose npu np7 mswm mswh-all <dev_id> <action>` | Show/clear all MSWH counters. |
| `diagnose npu np7 mswm mswh-to-hrx <dev_id> <action>` | Show/clear MSWH-to-HRX counter. |
| `diagnose npu np7 mswm mswm-all <dev_id> <action>` | Show/clear all MSWM counters. |
| `diagnose npu np7 mswm mswm-to-module <dev_id> <action>` | Show/clear MSWM-to-module counters. |
| `diagnose npu np7 np-port` | Show NP port status. |
| `diagnose npu np7 pba <dev-id>` | Show packet buffer counters. |
| `diagnose npu np7 pdq <dev-id> <action>` | Show packet descriptor queue counters. |
| `diagnose npu np7 phy-status` | Show PHY status. |
| `diagnose npu np7 pmon <dev-id> <action>` | Show engine performance monitor counters. |
| `diagnose npu np7 port-list <action>` | Show port list. |
| `diagnose npu np7 readtbl <dev_id> <tbl_name> <inst_id> <ent_index>` | Read NP7 configuration table. |
| `diagnose npu np7 serdes` | NP7 serdes. |
| `diagnose npu np7 serdes linkscan` | Enable/disable NP linkscan. |
| `diagnose npu np7 serdes linkscan disable` | Disable NP linkscan |
| `diagnose npu np7 serdes linkscan enable` | Enable NP linkscan |
| `diagnose npu np7 serdes pma_eye_diagram <npu_id> <serdes_id> <lane> <ber_exp> <mode>` | Create eye diagram |
| `diagnose npu np7 serdes pma_register` | Read/write PMA registers. |
| `diagnose npu np7 serdes pma_register read <npu_id> <serdes_id> <address>` | Read PMA registers. |
| `diagnose npu np7 serdes pma_register write <npu_id> <serdes_id> <address> <data>` | Write PMA registers. |
| `diagnose npu np7 session-offload-stats <dev_id> <action>` | Show/Clear session offload error counters. |
| `diagnose npu np7 setreg <dev_id> <register name> <reg-value>` | Write NP7 registers. |
| `diagnose npu np7 show-dsw-dts-profile <dev_id> <iport> <profile_id> <data_id>` | Show NP7 dsw dts profile table. |
| `diagnose npu np7 show-dsw-qtbl <dev_id> <iport> <oport> <queue_id>` | Read NP7 configuration table. |
| `diagnose npu np7 sse-stats <dev-id>` | Show session search engine counters. |
| `diagnose npu np7 sse-tpe-accounting <action>` | Enable/disable SSE accouting for deubugging purpose. |
| `diagnose npu np7 sw-np-que <dev-id>` | Show the queue counters on those switch ports which connected to the current NP |
| `diagnose npu np7 system-config` | Show system level driver configurations. |
| `diagnose npu np7 trng-freqency <dev_id>` | NP7 trng RO freqency read. |
| `diagnose npu np7 trng-read <dev_id> <size>` | NP7 entropy read. |
| `diagnose npu np7 vep-mode <vep_mode>` | Set VEP mode. |
| `diagnose npu np7 vlan-accounting <action>` | Enable/disable/show VLAN accouting for deubugging purpose. |
| `diagnose npu np7lite` | Network Processor version 7 |
| `diagnose npu np7lite dce-drop-all <dev_id> <action>` | Show/clear all dce drop counters. |
| `diagnose npu np7lite dce-dsw-drop <dev_id> <action>` | Show/clear DSW drop counters. |
| `diagnose npu np7lite dce-eng-drop <dev_id> <action>` | Show/clear ENG drop counters. |
| `diagnose npu np7lite dce-eng-stats <dev_id> <action>` | Show/clear DSW drop counters by source modules. |
| `diagnose npu np7lite dce-hif-drop <dev_id> <action>` | Show/clear HIF drop counters. |
| `diagnose npu np7lite dce-ihp-drop <dev_id> <action>` | Show/clear IHP drop counters. |
| `diagnose npu np7lite dce-l2p-drop <dev_id> <action>` | Show/clear L2P drop counters. |
| `diagnose npu np7lite dce-msw-stats <dev_id> <action>` | Show/clear DSW drop counters by destination modules. |
| `diagnose npu np7lite debug-serial-console-output` | set serial console output |
| `diagnose npu np7lite debug-ssh-telnet-output` | set ssh/telnet output |
| `diagnose npu np7lite dsw-buf-stats <dev_id> <action>` | Show/clear DSW topmon. |
| `diagnose npu np7lite dvlan-mode` | Set DVLAN mode. |
| `diagnose npu np7lite dvlan-mode 802.1AD <dev-id>` | Set dvlan mode to 802.1AD |
| `diagnose npu np7lite dvlan-mode 802.1Q <dev-id>` | Set dvlan mode to 802.1Q |
| `diagnose npu np7lite dvlan-mode-list` | list DVLAN mode info |
| `diagnose npu np7lite eth-eye-surf` | eth eye surf data |
| `diagnose npu np7lite getreg <dev_id> <register name> <depth>` | Read NP7LITE registers. |
| `diagnose npu np7lite init-params` | Show driver initialization parameters. |
| `diagnose npu np7lite ipl` | ipl cmds |
| `diagnose npu np7lite linkscan` | linkscan cmds |
| `diagnose npu np7lite listreg <register name> <depth>` | List NP7LITE registers. |
| `diagnose npu np7lite listtbl <table type>` | List NP7LITE configuration tables. |
| `diagnose npu np7lite log-clean` | clean np7lite log |
| `diagnose npu np7lite mac-mibs <dev_id> <action>` | Show/clear MAC MIBs counters. |
| `diagnose npu np7lite mas <dev_id>` | Show DDR memory access module (MAS) information. |
| `diagnose npu np7lite mii-debug` | mii debug cmds |
| `diagnose npu np7lite mii-rw` | mii read/write cmds |
| `diagnose npu np7lite monitor-hpe` | Monitor HPE setting and host queue status counters without packet dropping. |
| `diagnose npu np7lite monitor-hpe disable` | Disable monitor hpe |
| `diagnose npu np7lite monitor-hpe enable` | Enable monitor hpe |
| `diagnose npu np7lite msg <dev_id> <action>` | Show message counters. |
| `diagnose npu np7lite p2a` | p2a cmds |
| `diagnose npu np7lite pba <dev_id>` | Show packet buffer counters. |
| `diagnose npu np7lite pcie-eye-surf` | eth eye surf data |
| `diagnose npu np7lite phy-init` | phy init cmds |
| `diagnose npu np7lite phy-status` | Show PHY status. |
| `diagnose npu np7lite phy0` | phy0 cmds |
| `diagnose npu np7lite pmon <dev_id> <action>` | Show engine performance monitor counters. |
| `diagnose npu np7lite pmon-s <dev_id> <action>` | Show engine performance summary counters. |
| `diagnose npu np7lite port-list` | Show port list. |
| `diagnose npu np7lite prng-read <round> <buf_cnt> <buf_size> <dump>` | Read SOC5 PRNG buffer |
| `diagnose npu np7lite prng_reseed` | Test SOC5 PRNG reseed |
| `diagnose npu np7lite readtbl <dev_id> <tbl_name> <inst_id> <ent_index>` | Read NP7LITE configuration table. |
| `diagnose npu np7lite reg-read-counter <dev_id> <register name>` | NP7LITE registers reading counter. |
| `diagnose npu np7lite reg-write-counter <dev_id> <register name>` | NP7LITE registers writing counter. |
| `diagnose npu np7lite serdes-init` | serdes init cmds |
| `diagnose npu np7lite serdes-mode` | serdes mode cmds |
| `diagnose npu np7lite serdes-reg` | serdes register cmds |
| `diagnose npu np7lite serdes-status` | Show SERDES status. |
| `diagnose npu np7lite show-dsw-dts-profile <dev_id> <iport> <profile_id> <data_id>` | Show NP7LITE dsw dts profile table. |
| `diagnose npu np7lite sse-stats <dev_id>` | Show session search engine counters. |
| `diagnose npu np7lite sse-tpe-accounting <action>` | Enable/disable SSE accouting for deubugging purpose. |
| `diagnose npu np7lite system-config` | Show system level driver configurations. |
| `diagnose npu np7lite trng-buffer-check <chip_id> <buf_size> <dump>` | Check SOC5 TRNG buffer size |
| `diagnose npu np7lite trng-file-dump <chip_id> <runtimes> <record_size> <dump>` | Generate SOC5 FIPS TRNG file to /tmp(Max file size:15411200=100*1204*1024/8=481600*32; dump set 32 to create 16 single RO enable files.) |
| `diagnose npu np7lite trng-read <chip_id> <buf_size> <dump>` | Test SOC5 TRNG buffer |
| `diagnose npu np7lite trng-romap <chip_id> <dump RO>` | Set SOC5 TRNG RO mapping (16 RO rings[1,3,7-65535],romap=983056[0xf0010] for quick trng file dump.) |
| `diagnose npu nturbo` | Display NTurbo information. |
| `diagnose npu nturbo driver` | Show driver stats. |
| `diagnose npu sniffer` | NPU sniffer. |
| `diagnose npu sniffer filter` | Sniffer filters. |
| `diagnose npu sniffer filter clear` | Clear all filter config. |
| `diagnose npu sniffer filter dir <x>` | Direction of the traffic. |
| `diagnose npu sniffer filter dport <xxxxx>` | Layer 4 Destination port. |
| `diagnose npu sniffer filter dstip <xxx.xxx.xxx.xxx>/<xxx.xxx.xxx.xxx>` | Destination IP. |
| `diagnose npu sniffer filter dstip6 <x:x:x:x:x:x:x:x>/<x:x:x:x:x:x:x:x>` | Destination IP6. |
| `diagnose npu sniffer filter ethtype <xxxx>` | non IP Ethernet Type. |
| `diagnose npu sniffer filter intf <xxxx>` | Interfaces to sniffer. |
| `diagnose npu sniffer filter ip <xxx.xxx.xxx.xxx>/<xxx.xxx.xxx.xxx>` | IP address. |
| `diagnose npu sniffer filter ip6 <x:x:x:x:x:x:x:x>/<x:x:x:x:x:x:x:x>` | IP6 Address. |
| `diagnose npu sniffer filter outgoing_intf <xxxx>` | NOT a filtering field! Intf that the mirrored traffic goes to. |
| `diagnose npu sniffer filter port <xxxxx>` | Layer 4 Port. |
| `diagnose npu sniffer filter protocol <xx>` | IP protocol. |
| `diagnose npu sniffer filter sport <xxxxx>` | Layer 4 Source port. |
| `diagnose npu sniffer filter srcip <xxx.xxx.xxx.xxx>/<xxx.xxx.xxx.xxx>` | Source IP. |
| `diagnose npu sniffer filter srcip6 <x:x:x:x:x:x:x:x>/<x:x:x:x:x:x:x:x>` | Source IP6. |
| `diagnose npu sniffer start` | Start sniffer. |
| `diagnose npu sniffer stop` | Stop sniffer. |

## diagnose oci

| Syntax | Description |
|---|---|
| `diagnose oci pubkey <name>` | Display OCI public key information. |

## diagnose on-demand-sniffer

| Syntax | Description |
|---|---|
| `diagnose on-demand-sniffer delete-results <mkey/name>` | Delete files associated with an on-demand sniffer. Does not delete the config entry. |
| `diagnose on-demand-sniffer list <mkey/name>` | List on-demand sniffers and its info. |
| `diagnose on-demand-sniffer start <mkey/name>` | Start an on-demand sniffer. |
| `diagnose on-demand-sniffer stop <mkey/name>` | Stop an on-demand sniffer. |

## diagnose poe

| Syntax | Description |
|---|---|
| `diagnose poe controller-reset` | Reset Poe Controller |
| `diagnose poe debug <value0> <value1> <value2> <value3> <value4> <value5> <value6> <value7>` | debug POE function |
| `diagnose poe device-info` | Show POE Device Information |
| `diagnose poe get-port-status <port>` | Get port's PoE status |
| `diagnose poe list` | Display all PoE ports |
| `diagnose poe power-stats` | Show POE Device Power Budget and Measured Overall Power |
| `diagnose poe reset <port>` | Reset Poe port |
| `diagnose poe set-port-status` | Set port PoE status |
| `diagnose poe set-port-status disable <port>` | Shutdown PoE on this port |
| `diagnose poe set-port-status enable <port>` | Enable PoE on this port |
| `diagnose poe sifos-test-settings` | Enable/Disable Sifos Test Register Settings |
| `diagnose poe sifos-test-settings disable` | Disable Sifos Test Settings |
| `diagnose poe sifos-test-settings enable` | Enable Sifos Test Settings |
| `diagnose poe system-status` | Show POE Device System Status |

## diagnose radiusd

| Syntax | Description |
|---|---|
| `diagnose radiusd test <level>` | Send test command to RADIUS daemon. |

## diagnose report

| Syntax | Description |
|---|---|
| `diagnose report clear-filter` | clear-filter |
| `diagnose report dataset` | dataset |
| `diagnose report filter` | filter |
| `diagnose report min-points` | min-points |
| `diagnose report ondemand-table` | ondemand-table |
| `diagnose report sql` | sql |
| `diagnose report time` | time |
| `diagnose report top-n` | top-n |

## diagnose report-runner

| Syntax | Description |
|---|---|
| `diagnose report-runner clean` | Delete all Report Runner results. |
| `diagnose report-runner trigger` | Execute a report. |
| `diagnose report-runner trigger security-rating-reports` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |
| `diagnose report-runner vuln-clean` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |
| `diagnose report-runner vuln-read` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |

## diagnose report-runner-v2

| Syntax | Description |
|---|---|
| `diagnose report-runner-v2 clean` | Clean all Report Runner V2 results. |
| `diagnose report-runner-v2 security-rating` | Security Rating. |
| `diagnose report-runner-v2 security-rating clean` | Delete all Security Rating v2 results. |
| `diagnose report-runner-v2 security-rating reset-trigger` | Reset the automatic trigger timeout. |
| `diagnose report-runner-v2 security-rating trigger` | Force trigger a full run. |
| `diagnose report-runner-v2 security-rating trigger-check <check>` | Trigger a specific check. |
| `diagnose report-runner-v2 security-rating vuln-read` | View critical vulnerability results. |

## diagnose rsso

| Syntax | Description |
|---|---|
| `diagnose rsso delete` | Delete entries in RSSO database. |
| `diagnose rsso query carrier-endpoint <endpoint> <ip>` | Query by End Point. |
| `diagnose rsso query ip <ip>` | Query by IP address. |
| `diagnose rsso query ip6 <ip6> <ip>` | Query by IP6 address. |
| `diagnose rsso query rsso-key <name> <ip>` | Query by RSSO key. |
| `diagnose rsso resync` | Resync RSSO database in the vdom from its peer. |
| `diagnose rsso resync fgcp` | Resync from FGCP peer. |
| `diagnose rsso resync fgsp <vdom>` | Resync from FGSP peer. |

## diagnose saas

| Syntax | Description |
|---|---|
| `diagnose saas reload` | Reload SaaS database. |
| `diagnose saas show` | Show SaaS database. |
| `diagnose saas show apps` | Show SaaS database application list. |
| `diagnose saas show details` | Show SaaS database details. |
| `diagnose saas show status` | Show SaaS database status. |

## diagnose settings

| Syntax | Description |
|---|---|
| `diagnose settings info` | Show all diagnose settings. |
| `diagnose settings reset` | Reset all diagnose settings. |

## diagnose sfp-dsl

| Syntax | Description |
|---|---|
| `diagnose sfp-dsl shell` | merlin cli |

## diagnose sladb

| Syntax | Description |
|---|---|
| `diagnose sladb domain-list <target-name>` | List all domains under a specific target predefined by FortiGuard. |
| `diagnose sladb protocol-list <target-name> <domain-name>` | List all protocols under specific target and domain predefined by FortiGuard. |
| `diagnose sladb target-list` | List all targets predefined by FortiGuard. |

## diagnose sniffer

| Syntax | Description |
|---|---|
| `diagnose sniffer dpdk <interface> <filter> <verbose> <count> <tsformat> <frame size>` | Sniff packets on Rx/Tx of DPDK interfaces. (DPDK Sniffing Mode) |
| `diagnose sniffer migsock` | Sniff migsock packets. |
| `diagnose sniffer migsock debug-trace` | Enable/disable debug trace. |
| `diagnose sniffer migsock debug-trace disable` | Disable debug trace. |
| `diagnose sniffer migsock debug-trace enable` | Enable debug trace. |
| `diagnose sniffer migsock filter <filter>` | Filter flow. |
| `diagnose sniffer migsock ssl-trace` | Enable/disable SSL trace. |
| `diagnose sniffer migsock ssl-trace disable` | Disable SSL trace. |
| `diagnose sniffer migsock ssl-trace enable` | Enable SSL trace. |
| `diagnose sniffer migsock start` | Start sniffer. |
| `diagnose sniffer migsock timestamp` | Enable/disable timestamp trace. |
| `diagnose sniffer migsock timestamp disable` | Disable timestamp trace. |
| `diagnose sniffer migsock timestamp enable` | Enable timestamp trace. |
| `diagnose sniffer packet <interface> <filter> <verbose> <count> <tsformat> <frame size>` | Sniff packets. |

## diagnose snmp

| Syntax | Description |
|---|---|
| `diagnose snmp ip` | Some IP stats. |
| `diagnose snmp ip frags <rate>` | Fragmentation and reassembly info. |
| `diagnose snmp ip icmp <rate>` | ICMP related statistics info. |
| `diagnose snmp ip ip <rate>` | IP related statistics info. |
| `diagnose snmp ip tcp` | TCP related statistics info. |
| `diagnose snmp ip udp <rate>` | UDP related statistics info. |
| `diagnose snmp ip6` | Some IPv6 stats. |
| `diagnose snmp ip6 frags <rate>` | Fragmentation and reassembly info. |
| `diagnose snmp ip6 icmp6 <rate>` | ICMP related statistics info. |
| `diagnose snmp ip6 ip6 <rate>` | IP related statistics info. |
| `diagnose snmp ip6 udp6 <rate>` | UDP related statistics info. |
| `diagnose snmp net` | Some network statistics. |
| `diagnose snmp net stat` | Network statistics. |
| `diagnose snmp trap` | SNMP trap diagnostics. |
| `diagnose snmp trap send` | Generate a trap event. |

## diagnose switch-controller

| Syntax | Description |
|---|---|
| `diagnose switch-controller dsl` | DSL. |
| `diagnose switch-controller dsl add <switch> <port-name> <mac>` | Add DSL session. |
| `diagnose switch-controller dsl delete <switch> <port-name> <mac>` | Delete DSL session. |
| `diagnose switch-controller dsl show` | Dump all DSL ports. |
| `diagnose switch-controller flow-collector` | Flow collector. |
| `diagnose switch-controller flow-collector status` | Display flow collector status. |
| `diagnose switch-controller mac-cache` | Mac cache. |
| `diagnose switch-controller mac-cache filter` | Filter to dump devices connected to managed FortiSwitch. |
| `diagnose switch-controller mac-cache filter clear` | Clear the configured device filter. |
| `diagnose switch-controller mac-cache filter intf-name <intf-name>` | Device filter interface name. |
| `diagnose switch-controller mac-cache filter mac <mac>` | Device filter MAC Address. |
| `diagnose switch-controller mac-cache filter vlan-id <vlan-id>` | Device filter VLAN ID. |
| `diagnose switch-controller mac-cache show <switch>` | Show running clients. |
| `diagnose switch-controller mac-device` | MAC devices. |
| `diagnose switch-controller mac-device cache` | Event cached MAC address. |
| `diagnose switch-controller mac-device dynamic` | Display detected DPP devices which matches dynamic port policy. |
| `diagnose switch-controller mac-device nac` | Display NAC devices. |
| `diagnose switch-controller mac-device nac known` | Display detected NAC devices which matches NAC policy. |
| `diagnose switch-controller mac-device nac onboarding` | Display onboarding NAC devices with no matching NAC policy. |
| `diagnose switch-controller nac-tag` | Add, remove, or show MAC from NAC dynamic firewall tag. |
| `diagnose switch-controller nac-tag add <tag> <mac>` | Add MAC to dynamic NAC tag. |
| `diagnose switch-controller nac-tag delete <tag> <mac>` | Delete MAC from dynamic NAC tag. |
| `diagnose switch-controller nac-tag get <tag>` | Show all MACs associated with dynamic NAC tag. |
| `diagnose switch-controller restart-daemon` | Restart switch controller daemons. |
| `diagnose switch-controller restart-daemon acd` | Restart switch-controller daemon. |
| `diagnose switch-controller restart-daemon swtpd <switch>` | Restart switch-controller daemon in FortiSwitch device. |
| `diagnose switch-controller switch-info` | Switch information. |
| `diagnose switch-controller switch-info 802.1X <switch> <port>` | Managed FortiSwitch port 802.1X status. |
| `diagnose switch-controller switch-info 802.1X-dacl <switch> <port>` | Managed FortiSwitch port 802.1X dynamic ACL status. |
| `diagnose switch-controller switch-info acl-counters <switch> <port>` | Managed FortiSwitch port ACL counters. |
| `diagnose switch-controller switch-info arp-inspection stats-clear <vlan-id> <switch>` | stats-clear Clear ARP inspection statistics. |
| `diagnose switch-controller switch-info dhcp-snooping status <switch>` | status DHCP snooping status. |
| `diagnose switch-controller switch-info fan <switch>` | List fan status. |
| `diagnose switch-controller switch-info flapguard` | Managed FortiSwitch flap guard. |
| `diagnose switch-controller switch-info flow-tracking statistics <switch>` | statistics Flow statistics data. |
| `diagnose switch-controller switch-info igmp-snooping status <switch>` | status Managed FortiSwitch IGMP snooping status. |
| `diagnose switch-controller switch-info ip-source-guard violations <switch>` | violations Managed FortiSwitch IP source guard violation information in hardware. |
| `diagnose switch-controller switch-info lldp` | LLDP-related information. |
| `diagnose switch-controller switch-info lldp stats <switch> <port>` | LLDP port statistics. |
| `diagnose switch-controller switch-info loop-guard <switch>` | Managed FortiSwitch loop-guard status. |
| `diagnose switch-controller switch-info mac-table <switch> <vlan-id>` | Managed FortiSwitch MAC address list. |
| `diagnose switch-controller switch-info mclag` | Dumps MCLAG related information from FortiSwitch. |
| `diagnose switch-controller switch-info mclag icl <switch>` | Dumps MCLAG inter-chassis-link(ICL). |
| `diagnose switch-controller switch-info mclag list <switch> <mclag-trunk-name>` | Dumps MCLAG list. |
| `diagnose switch-controller switch-info mirror` | Managed FortiSwitch mirror information. |
| `diagnose switch-controller switch-info mirror status <switch>` | Mirror session status. |
| `diagnose switch-controller switch-info modules` | Dumps modules related information from FortiSwitch. |
| `diagnose switch-controller switch-info modules detail <switch> <port>` | Managed FortiSwitch module details. |
| `diagnose switch-controller switch-info modules limits <switch> <port>` | Managed FortiSwitch module limits. |
| `diagnose switch-controller switch-info modules status <switch> <port>` | Managed FortiSwitch module status. |
| `diagnose switch-controller switch-info modules summary <switch> <port>` | Managed FortiSwitch module summary. |
| `diagnose switch-controller switch-info option82-mapping snooping hex <switch> <vlan> <port>` | snooping hex Display DHCP option 82 string in hex format. |
| `diagnose switch-controller switch-info poe` | PoE-related information. |
| `diagnose switch-controller switch-info poe detail <switch> <port>` | PoE detail. |
| `diagnose switch-controller switch-info poe summary <switch>` | PoE summary. |
| `diagnose switch-controller switch-info port-properties <switch> <port>` | Managed FortiSwitch port properties. |
| `diagnose switch-controller switch-info port-stats <switch> <port>` | Managed FortiSwitch port statistics. |
| `diagnose switch-controller switch-info qos-stats <switch> <port>` | Managed FortiSwitch QoS statistics. |
| `diagnose switch-controller switch-info rpvst <switch> <port>` | Managed FortiSwitch STP port information are inter-operating with rapid PVST network. |
| `diagnose switch-controller switch-info stacking` | Managed FortiSwitch stacking details. |
| `diagnose switch-controller switch-info stacking ring <switch>` | Managed FortiSwitch stacking ring connection details. |
| `diagnose switch-controller switch-info stacking status <switch>` | Managed FortiSwitch stacking status summary. |
| `diagnose switch-controller switch-info status <switch>` | System status. |
| `diagnose switch-controller switch-info stp <switch> <instance-id>` | Managed FortiSwitch STP instance status. |
| `diagnose switch-controller switch-info trunk` | Trunk information. |
| `diagnose switch-controller switch-info trunk config <switch>` | Managed FortiSwitch trunk config information. |
| `diagnose switch-controller switch-info trunk status <switch> <trunk-port>` | Managed FortiSwitch trunk status. |
| `diagnose switch-controller switch-recommendation unlock-topo-lldp-profile <fortilink interface>` | unlock-topo-lldp-profile Unlock topology via LLDP profile. |
| `diagnose switch-controller system-info` | Switch-controller system information. |
| `diagnose switch-controller system-info show` | Show switch-controller system info. |
| `diagnose switch-controller telemetry` | FortiSwitch telemetry. |
| `diagnose switch-controller telemetry show` | Show FortiSwitch telemetry. |
| `diagnose switch-controller telemetry show mac-stats switch <switch>` | switch Show FortiSwitch telemetry. |
| `diagnose switch-controller telemetry show switch <switch>` | Show FortiSwitch telemetry. |
| `diagnose switch-controller telemetry show switch-port <switch> <port>` | Show FortiSwitch port telemetry. |
| `diagnose switch-controller topology` | Topology commands. |
| `diagnose switch-controller topology reset` | Topology reset commands. |
| `diagnose switch-controller topology reset isl-peer-flag <switch> <port>` | Reset isl peer flag. |
| `diagnose switch-controller topology set` | Topology set commands. |
| `diagnose switch-controller topology set fortilink-flag <switch> <port>` | Set FortiLink flag. |
| `diagnose switch-controller topology set isl-peer-flag <switch> <port>` | Set isl peer flag. |
| `diagnose switch-controller traffic-capture` | Traffic capture. |
| `diagnose switch-controller traffic-capture show` | Dump all sniffer sessions. |
| `diagnose switch-controller traffic-capture start <fortilink-interface> <mac>` | Start sniffer session. |
| `diagnose switch-controller traffic-capture stop <fortilink-interface> <mac>` | Stop sniffer session and callback. |
| `diagnose switch-controller trigger` | Trigger switch controller processing. |
| `diagnose switch-controller trigger config-sync <switch>` | Triggers full configuration synchronization for FortiSwitch. |
| `diagnose switch-controller trigger mac-sync` | Trigger MAC sync for all managed FortiSwitches. |
| `diagnose switch-controller trigger nac-mac-cache-sync <switch>` | Triggers NAC MAC cache synchronization from FortiSwitch. |
| `diagnose switch-controller tunnel-status <switch>` | Switch-controller tunnel status. |

## diagnose sys

| Syntax | Description |
|---|---|
| `diagnose sys 802-1x` | 802.1X diagnostics. |
| `diagnose sys 802-1x status` | Display 802.1X port-based authentication status. |
| `diagnose sys 802-1x valgrind` | Valgrind analysis. |
| `diagnose sys 802-1x valgrind disable` | Force daemon to restart. |
| `diagnose sys 802-1x valgrind enable` | Force daemon to restart. |
| `diagnose sys 802-1x valgrind log` | Valgrind logs. |
| `diagnose sys 802-1x valgrind log clear` | Clear logs. |
| `diagnose sys 802-1x valgrind log show` | Show logs. |
| `diagnose sys 802-1x valgrind memcheck` | Force daemon to restart. |
| `diagnose sys 802-1x valgrind memcheck_less` | Force daemon to restart. |
| `diagnose sys 802-1x valgrind status` | Show valgrind status. |
| `diagnose sys 802-1x-addr` | 802.1X firewall address. |
| `diagnose sys 802-1x-addr add` | add |
| `diagnose sys 802-1x-addr del` | del |
| `diagnose sys 802-1x-addr dump` | dump |
| `diagnose sys 802-1x-addr6` | 802.1X firewall address6. |
| `diagnose sys 802-1x-addr6 add` | add |
| `diagnose sys 802-1x-addr6 del` | del |
| `diagnose sys 802-1x-addr6 dump` | dump |
| `diagnose sys acme` | ACME client diagnostics. |
| `diagnose sys acme add-account <id> <url> <ca_url> <status> <contact> <privatekey> <passphrase>` | Import an ACME account to 'system acme.accounts'. |
| `diagnose sys acme clear-staging <domain>` | Force-delete the staging area of the ACME client for a given domain. |
| `diagnose sys acme debug` | Debug output options for the ACME client. |
| `diagnose sys acme debug disable` | Disable debug output. |
| `diagnose sys acme debug enable` | Enable debug output options. |
| `diagnose sys acme debug enable level` | Set debug level. |
| `diagnose sys acme debug enable level debug` | debug |
| `diagnose sys acme debug enable level error` | error |
| `diagnose sys acme debug enable level info` | info |
| `diagnose sys acme debug enable level verbose` | verbose |
| `diagnose sys acme debug enable level veryverbose` | veryverbose |
| `diagnose sys acme debug enable level warning` | warning |
| `diagnose sys acme delete-cert <domain>` | Delete certificate from the ACME cert store for a given domain. |
| `diagnose sys acme force-renew <domain>` | Force the renewal of a certificate. |
| `diagnose sys acme list-archive` | List the certificate archive. |
| `diagnose sys acme list-domains` | List certificates currently present in the ACME cert store by CN domain. |
| `diagnose sys acme purge-all` | Delete the whole ACME cert store, including account data. |
| `diagnose sys acme purge-archive` | Delete everything in the cert store archive. |
| `diagnose sys acme purge-certs` | Delete all certificates from the ACME cert store. |
| `diagnose sys acme regenerate-client-config` | Regenerate config for mod_md. |
| `diagnose sys acme regenerate-store` | Regenerate store from config. |
| `diagnose sys acme restart` | Gracefully restart Apache. |
| `diagnose sys acme show-archive <domain>` | Show the certificate archive for a given CN domain. |
| `diagnose sys acme show-client-config` | Show config files for mod_md. |
| `diagnose sys acme show-passphrase` | Shows the plaintext passphrase of the ACME cert store. |
| `diagnose sys acme status-full <domain>` | Fetch the ACME client full status log for a given CN domain. |
| `diagnose sys bcm_intf` | Bcm sdk interface |
| `diagnose sys bcm_intf cli <command>` | sdk command line |
| `diagnose sys bcm_intf cmd <command> <parameters>` | sdk command line |
| `diagnose sys bcm_intf console` | Toggle BCM SDK console debug |
| `diagnose sys bcm_intf sharedmem` | Shared memory |
| `diagnose sys bcm_intf stats` | API stats |
| `diagnose sys botnet-domain` | Botnet domain diagnostics. |
| `diagnose sys botnet-domain hit` | Botnet domain hits. |
| `diagnose sys botnet-domain list` | List botnet domain entry. |
| `diagnose sys botnet-ip` | Botnet IP diagnostics. |
| `diagnose sys botnet-ip find <ip> <port> <proto>` | Find botnet IP entry. |
| `diagnose sys botnet-ip flush` | Flush botnet IP entry hit count data. |
| `diagnose sys botnet-ip hit` | Show botnet IP entry hit count data. |
| `diagnose sys botnet-ip list <offset> <number>` | List botnet IP entry. |
| `diagnose sys cellular-modem` | 5G cellular modem. |
| `diagnose sys cellular-modem data-session-info < 1 \| 2 \| all>` | Cellular modem data session information |
| `diagnose sys cellular-modem gps-info < 1 \| 2 \| all>` | Cellular modem GPS information |
| `diagnose sys cellular-modem modem-details < 1 \| 2 \| all>` | Cellular modem detailed information |
| `diagnose sys cellular-modem signal-info < 1 \| 2 \| all>` | Cellular modem signal information |
| `diagnose sys cellular-modem sim-info < 1 \| 2 \| all>` | Cellular modem SIM card information |
| `diagnose sys cellular-modem traffic-status < 1 \| 2 \| all>` | Cellular modem traffic status |
| `diagnose sys certificate-blocklist` | Certificate blocklist diagnostics. |
| `diagnose sys certificate-blocklist count` | Get number of entries in malware certificate blocklist. |
| `diagnose sys certificate-blocklist delete-disk` | Delete malicious certificate database from disk. |
| `diagnose sys certificate-blocklist delete-mcdb` | Delete malicious certificate database. |
| `diagnose sys certificate-blocklist query <value>` | Query with a certificate hash. |
| `diagnose sys certificate-blocklist read-range <start> <count>` | List entries in malware certificate blocklist based on starting index and count. |
| `diagnose sys certificate-blocklist save-disk` | Save malicious certificate database to disk. |
| `diagnose sys certificate-blocklist status` | Display certificate blocklist status. |
| `diagnose sys cmdb` | CMDB related information. |
| `diagnose sys cmdb buf-sz` | Show cmdb buffer size. |
| `diagnose sys cmdb dump` | Dump cmdb internal data. |
| `diagnose sys cmdb dump cmdb-lock` | Dump cmdb lock. |
| `diagnose sys cmdb dump local-cfgtype-lock` | Dump cmdb lock. |
| `diagnose sys cmdb flag` | CMDB related flags. |
| `diagnose sys cmdb flag info` | CMDB related flags information. |
| `diagnose sys cmdb flag reset` | Reset CMDB related flags. |
| `diagnose sys cmdb flag reset script-running` | Reset CMDB script-running flag. |
| `diagnose sys cmdb info` | CMDB information. |
| `diagnose sys cmdb obj-verno <global\|vdom-name> <obj-path> <obj-name>` | Display object version#. |
| `diagnose sys cmdb refcnt` | Datasource reference count. |
| `diagnose sys cmdb refcnt reset <path.object.mkey> <tablename>` | Reset reference count to be consistent with real reference. |
| `diagnose sys cmdb refcnt show <path.object.mkey> <tablename>` | Show datasource reference details. |
| `diagnose sys cmdb-profile` | Get CMDB profile information. |
| `diagnose sys cmdb-profile info` | Get CMDB profile shm info. |
| `diagnose sys cmdb-profile reset` | Reset CMDB profile shm info. |
| `diagnose sys cmdb-profile top10` | sort nodes by operator's time |
| `diagnose sys cmdb-profile top10 average [n]` | sort nodes by operator's average time |
| `diagnose sys cmdb-profile top10 total [n]` | sort nodes by operator's total time |
| `diagnose sys config-transaction` | Config transaction related information. |
| `diagnose sys config-transaction show` | Show config transaction information. |
| `diagnose sys config-transaction show entity-by-txn <txn-id>` | Show configuration objects being configured by individual transactions. |
| `diagnose sys config-transaction show mctx` | Show mctx. |
| `diagnose sys config-transaction show txn-cli-commands <txn-id>` | Show CLI commands used in a given transaction. |
| `diagnose sys config-transaction show txn-entity` | Show configuration objects being configured in transactions. |
| `diagnose sys config-transaction show txn-info` | Show config transaction details. |
| `diagnose sys config-transaction show txn-lock` | Show transaction lock status. |
| `diagnose sys config-transaction show txn-meta` | Show config transaction meta information. |
| `diagnose sys config-transaction status` | Show config transaction status in current CLI. |
| `diagnose sys cpuset` | cpuset |
| `diagnose sys cpuset interrupt <xxx>` | cpuset of interrupt |
| `diagnose sys cpuset process <xxx>` | cpuset of process |
| `diagnose sys csf` | Security Fabric diagnostics. |
| `diagnose sys csf authorization` | Authorization requests and permits. |
| `diagnose sys csf authorization accept <SN> [Name]` | Authorize device to join CSF tree. |
| `diagnose sys csf authorization deny <SN> [Name]` | Deny device from joining CSF tree. |
| `diagnose sys csf authorization pending-list` | List of pending requests to join security fabric. |
| `diagnose sys csf datasource-users <path> <table>` | List objects referencing a CMDB table as datasource. |
| `diagnose sys csf dependency-list` | Show dependency list of the object. |
| `diagnose sys csf downstream [-x] [-a]` | Show connected downstream FortiGates. |
| `diagnose sys csf downstream-devices <device type> [vdom] [group]` | Show downstream fabric device. |
| `diagnose sys csf dynamic-sync-read <count>` | Read incoming dynamic sync data updates |
| `diagnose sys csf dynamic-sync-request` | Get the current dynamic sync data from csfd |
| `diagnose sys csf dynamic-sync-update <content> <count>` | Change the dynamic sync update data |
| `diagnose sys csf fabric-device` | Debug fabric device handling. |
| `diagnose sys csf fabric-device list` | List all known fabric devices. |
| `diagnose sys csf file` | csfd file management. |
| `diagnose sys csf file cat <name>` | Dump file. |
| `diagnose sys csf file top-mem [count]` | Display largest files. |
| `diagnose sys csf forticloud-id-list` | List of FortiCloud IDs of downstreams. |
| `diagnose sys csf get-bulk-global-view [refresh seconds]` | Request global view file |
| `diagnose sys csf initialize-cmd <path> <cmdb_path> <cmdb_table>` | send an init command for merge. |
| `diagnose sys csf list-vdoms` | List vdoms collected in this fabric node |
| `diagnose sys csf merge-cmd <path> <cmdb_path> <cmdb_table> <key> <new_key>` | send a merge command to downstream. |
| `diagnose sys csf neighbor` | CSF enabled devices in adjacency. |
| `diagnose sys csf neighbor flush [interface]` | Clear discovered physical addresses of adjacent devices. |
| `diagnose sys csf neighbor list [interface]` | List discovered physical addresses of adjacent devices. |
| `diagnose sys csf query <path> [-pt]` | Query through CSF. |
| `diagnose sys csf ratelimit-test-sender <serial>` | Floods a socket tunnel to test rate limit behaviour. |
| `diagnose sys csf ratelimit-test-server <close-delay-seconds>` | A dummy server for the unix tunnel rate limit testing to work against. |
| `diagnose sys csf send-file [destination-uid] [source-filename]` | Send a file to another fabric member. |
| `diagnose sys csf send-test-log-upstream` | Send a test log to upstream |
| `diagnose sys csf seqpacket-message-listener <all\|root\|upstream\|downstream>` | Read a line over a tunneled seqpacket socket. |
| `diagnose sys csf seqpacket-message-sender <serial> <all\|root\|upstream\|downstream>` | Read a line over a tunneled seqpacket socket. |
| `diagnose sys csf stream-message-listener <all\|root\|upstream\|downstream>` | Read a line over a tunneled stream socket |
| `diagnose sys csf stream-message-sender <serial> <all\|root\|upstream\|downstream>` | Read a line over a tunneled stream socket. |
| `diagnose sys csf trigger-info-update <groups>` | Trigger an info file update |
| `diagnose sys csf tunnel-test-listener` | Test the reliable tunnel, listener side |
| `diagnose sys csf tunnel-test-sender <target-sn> <msg-content> <repeats>` | Test the reliable tunnel, sender side |
| `diagnose sys csf upstream` | Show connected upstream FortiGates. |
| `diagnose sys csf versions` | get latest incremental version of CSF groups. |
| `diagnose sys csum <file>` | System checksum. |
| `diagnose sys dayst-info <timezone db name> [year]` | Daylight saving time information. |
| `diagnose sys device` | Virtual domain device management. |
| `diagnose sys device add <vdname> <devname>` | Add device to Virtual Domain. |
| `diagnose sys device list <vdname>` | List devices in Virtual Domain. |
| `diagnose sys dhcp` | DHCP diagnostics. |
| `diagnose sys dhcp print-dhcp-server <id>` | print a dhcp server |
| `diagnose sys digital-io` | Diagnose commands for digital-io. |
| `diagnose sys digital-io state` | Show digital io state |
| `diagnose sys dump-conserve-info` | Dump all conserve related info to disk, replacing the old one. |
| `diagnose sys emac-vlan` | EMAC VLAN diagnostics. |
| `diagnose sys emac-vlan fdb` | EMAC VLAN forwarding DB. |
| `diagnose sys emac-vlan fdb list <string>` | Display EMAC VLAN forwarding DB. |
| `diagnose sys emac-vlan stat <string>` | Statistics of EMAC VLAN interfaces. |
| `diagnose sys external-address-resource` | External address resource. |
| `diagnose sys external-address-resource list <name>` | list |
| `diagnose sys external-generic-address-resource` | External generic address resource. |
| `diagnose sys external-mac-resource` | External mac resource. |
| `diagnose sys external-mac-resource list <name>` | list |
| `diagnose sys external-resource` | External resource. |
| `diagnose sys external-resource list <name>` | Dump external resource file by name. |
| `diagnose sys external-resource push-add` | Add entry to external resource set to push updates. |
| `diagnose sys external-resource push-api-json-commands <COMMANDS-JSON>` | Test push commands JSON API |
| `diagnose sys external-resource push-remove` | Remove entry to push external resource set to push updates. |
| `diagnose sys external-resource push-snapshot` | Overwrite external resource set to push updates. |
| `diagnose sys external-resource stats <name>` | Display external resource file info. |
| `diagnose sys external-resource stats-cache <name>` | Display cached external resource file stats. |
| `diagnose sys filesystem` | File system. |
| `diagnose sys filesystem hash` | Generate hash for files within the filesystem. |
| `diagnose sys filesystem last-modified-files [path] [number]` | List the last modified files. |
| `diagnose sys filesystem lsof` | List open files |
| `diagnose sys filesystem open-files [path]` | List open files. |
| `diagnose sys filesystem tree [path] [number]` | List the top files/folders tree. |
| `diagnose sys fips` | FIPS mode. |
| `diagnose sys fips error-mode` | Go to error mode. |
| `diagnose sys fips kat-error <KAT>` | Force test failure at next self-test. |
| `diagnose sys flash` | Flash image. |
| `diagnose sys flash format` | format shared data partition (flash partition #3) |
| `diagnose sys flash list <file>` | List flash images. |
| `diagnose sys forticonverter set-prompt-visibility` | FortiConverter config conversion service diagnostics. |
| `diagnose sys forticonverter create-ticket` | Create a ticket for FortiConverter conversion services. |
| `diagnose sys forticonverter custom-create-ticket` | Use the custom request API to create a ticket for FortiConverter conversion services. |
| `diagnose sys forticonverter download-status <ticket-id> <extension>` | Get current download status. |
| `diagnose sys forticonverter eligibility-status` | Show current FortiConverter eligibility status. |
| `diagnose sys forticonverter get-prompt-visibility` | Read the visibility status for the FortiConverter wizard on login. |
| `diagnose sys forticonverter result-availability <ticket-id> <extension>` | Retrieve result file availability status for a ticket. |
| `diagnose sys forticonverter set-source-fortigate <ticket-id> <source-serial>` | Set the source FortiGate for a FortiConverter ticket. |
| `diagnose sys forticonverter source-config-upload-status <ticket-id>` | Retrieve source config upload status for a draft ticket. |
| `diagnose sys forticonverter source-interfaces <ticket-id>` | Retrieve source interface JSON for a draft ticket. |
| `diagnose sys forticonverter start-download <ticket-id> <extension>` | Start download of config from a ticket. |
| `diagnose sys forticonverter submitted-info <ticket-id>` | Retrieve previously submitted info for a draft ticket. |
| `diagnose sys forticonverter update-eligibility` | Request updated eligibility status from FortiConverter. |
| `diagnose sys forticonverter update-result-availability` | Request updated result availability from FortiConverter. |
| `diagnose sys forticonverter upload-local-config <ticket-id>` | Upload local config to a ticket for this FGT. Debugging purposes only. |
| `diagnose sys forticonverter upload-status <ticket-id>` | Retrieve upload status for a ticket. |
| `diagnose sys fortidata` | FortiData diagnostics. |
| `diagnose sys fortidata labels` | Query FortiData labels. |
| `diagnose sys fortidata local-labels` | Read local FortiData labels file. |
| `diagnose sys fortidata service-ip` | Query FortiData HTTP/2 service information. |
| `diagnose sys fortimq` | FortiMQ diagnostics. |
| `diagnose sys fortimq test` | Test fortimq ipc and rabbitmq client. |
| `diagnose sys frag-mem` | Display memory usage of fragment processing. |
| `diagnose sys fullcone` | Fullcone diagnostics. |
| `diagnose sys geneve` | GENEVE diagnostics. |
| `diagnose sys geneve list` | Display GENEVE devices. |
| `diagnose sys geneve stat` | Display GENEVE statistics. |
| `diagnose sys gre` | GRE diagnostics. |
| `diagnose sys gre keepalive <name \| all>` | Keepalive status in GRE tunnels. |
| `diagnose sys gre list` | List GRE tunnels. |
| `diagnose sys h323` | H323 diagnostics. |
| `diagnose sys h323 call` | H323 calls. |
| `diagnose sys h323 call list` | List H323 calls. |
| `diagnose sys h323 debug-mask <mask>` | Mask for H323 kernel trace. |
| `diagnose sys h323 peer` | H323 peers. |
| `diagnose sys h323 peer list` | List H323 peers. |
| `diagnose sys h323 status` | Display h323 status. |
| `diagnose sys ha` | High availability. |
| `diagnose sys ha autoscale-peers <Enter> or <vdom-name>` | Show autoscale peers. |
| `diagnose sys ha check-vc` | check-vc |
| `diagnose sys ha checksum` | checksum. |
| `diagnose sys ha checksum autoscale-cluster` | Show autoscale cluster checksum. |
| `diagnose sys ha checksum cached <global/vdom-name>` | Show HA cached checksum. |
| `diagnose sys ha checksum cluster` | Show HA cluster checksum by serial number. |
| `diagnose sys ha checksum log` | Enable/disable log. |
| `diagnose sys ha checksum log clear` | Clear log. |
| `diagnose sys ha checksum log disable` | Disable log. |
| `diagnose sys ha checksum log enable` | Enable log. |
| `diagnose sys ha checksum recalculate <Enter> or <global/vdom-name>` | Re-calculate HA checksum. |
| `diagnose sys ha checksum show-nonsync` | Show non-sync HA checksum. |
| `diagnose sys ha checksum test` | test. |
| `diagnose sys ha dump-by` | Dump HA data by name. |
| `diagnose sys ha dump-by debug-zone` | Dump HA debug zone. |
| `diagnose sys ha dump-by device` | Dump HA device. |
| `diagnose sys ha dump-by group` | Dump all group. |
| `diagnose sys ha dump-by kernel` | Dump HA kernel info. |
| `diagnose sys ha dump-by rcache` | Dump rcache. |
| `diagnose sys ha dump-by vcluster` | Dump all vcluster. |
| `diagnose sys ha dump-by vdom` | Dump HA vdom info. |
| `diagnose sys ha extfile-sig` | Dump extfile's signature. |
| `diagnose sys ha fgsp-zone` | FGSP zone information. |
| `diagnose sys ha fib` | FIB information. |
| `diagnose sys ha hactx-stats` | HA context statistics |
| `diagnose sys ha hactx-stats clear` | HA context statistics |
| `diagnose sys ha hadiff` | HA diff debug. |
| `diagnose sys ha hadiff log` | Enable/disable log. |
| `diagnose sys ha hadiff log clear` | Clear log. |
| `diagnose sys ha hadiff log disable` | Disable log. |
| `diagnose sys ha hadiff log enable` | Enable log. |
| `diagnose sys ha hadiff log read` | Display log. |
| `diagnose sys ha hadiff max-sync-turns <integer>` | Set/get max number of sync turns. |
| `diagnose sys ha hadiff max-unsync-wait <integer>` | Set/get max unsync wait times. |
| `diagnose sys ha hadiff sync-from-higher <Integer>` | enable/disable sync config from higher build. |
| `diagnose sys ha hasync-conn-max-buf <hasync-conn-max-buf>` | Set the hasync connection maximum buffer number. |
| `diagnose sys ha hasync-stats` | hasync daemon stats. |
| `diagnose sys ha hasync-stats all` | Display hasync all objects' stats. |
| `diagnose sys ha hasync-stats by-object <integer>` | Display hasync stats by object. |
| `diagnose sys ha hasync-stats most-recent [integer]` | Display hasync objects recent stats. |
| `diagnose sys ha hasync-stats most-time [interger]` | Display hasync objects ranked by total time. |
| `diagnose sys ha heartbeat` | Show kernel heartbeat stats. |
| `diagnose sys ha history` | Cluster history information. |
| `diagnose sys ha history clear` | Clear cluster history. |
| `diagnose sys ha history read` | Display cluster history. |
| `diagnose sys ha mac` | Mac Information. |
| `diagnose sys ha pingsvr-secondary-force-reset` | Reset HA up time. |
| `diagnose sys ha recalculate-extfile-signature` | Recalculate external files signature in hasync daemon. |
| `diagnose sys ha reset-health-status` | Reset HA health status. |
| `diagnose sys ha reset-uptime` | Reset HA up time. |
| `diagnose sys ha reset-uptime-primary-only` | Reset HA up time (can take effect on primary unit only). |
| `diagnose sys ha session-sync-dev` | Session sync ports. |
| `diagnose sys ha session-sync-dev clear` | Clear session sync ports. |
| `diagnose sys ha session-sync-dev set` | Configure session sync ports. |
| `diagnose sys ha standalone-peers` | Standalone peers on kernel. |
| `diagnose sys ha standalone-peers reset-stats` | Reset standalone peers session/packet type counters in kernel. |
| `diagnose sys ha stats` | statistics |
| `diagnose sys ha status` | status |
| `diagnose sys ha sync-stats` | Dump HA sync statistics. |
| `diagnose sys ha sync-stats-reset` | Reset HA sync statistics. |
| `diagnose sys ha vlan-hb-monitor` | Dump vlan heartbeat monitor list. |
| `diagnose sys icap-remote-server` | Display remote icap servers status. |
| `diagnose sys icap-remote-server detail` | List remote icap servers status by workder connections detail. |
| `diagnose sys icap-remote-server status` | List remote icap servers status. |
| `diagnose sys icb` | ICB diagnostics. |
| `diagnose sys icb debug` | Debug settings. |
| `diagnose sys icb debug disable` | Disable (reset) level setting. |
| `diagnose sys icb debug info` | Enable info level setting. |
| `diagnose sys icb debug show` | Show current debug settings. |
| `diagnose sys icb debug verbose` | Enable verbose level setting. |
| `diagnose sys icb restart` | Restart the ICB manager daemon. |
| `diagnose sys icb stats` | Statistics. |
| `diagnose sys icb stats all` | Show all icbd stats and service cfg. |
| `diagnose sys icb stats cfg` | Show icbd service cfg. |
| `diagnose sys icb stats list` | Show icbd stats statistics. |
| `diagnose sys iotop <interval>` | Show disk-accessing processes. |
| `diagnose sys ipam` | IP Address Management diagnostics. |
| `diagnose sys ipam delete` | delete |
| `diagnose sys ipam delete device <sn>` | Delete device from IPAM server. |
| `diagnose sys ipam get` | get |
| `diagnose sys ipam get utilization` | get total ipam pool utilization |
| `diagnose sys ipam get utilization6` | get total ipam pool6 utilization |
| `diagnose sys ipam largest-available-subnet <ip-type>` | Get the largest currently available subnet size. |
| `diagnose sys ipam list` | list |
| `diagnose sys ipam list entries` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. List IPAM en |
| `diagnose sys ipam list entries ipv4` | List IPAM ipv4 entries. |
| `diagnose sys ipam list entries ipv6` | List IPAM ipv6 entries. |
| `diagnose sys ipam list free-subnets` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. List free IP |
| `diagnose sys ipam list free-subnets ipv4` | List free IPAM ipv4 subnets. |
| `diagnose sys ipam list free-subnets ipv6` | List free IPAM ipv6 subnets. |
| `diagnose sys ipam test` | Run ipamsd test |
| `diagnose sys ipsec-aggregate` | IPsec aggregate diagnostics. |
| `diagnose sys ipsec-aggregate list <name>` | List IPsec aggregates. |
| `diagnose sys kill <signal> <pid>` | Kill the process ID. |
| `diagnose sys link-monitor` | Link Monitor. |
| `diagnose sys link-monitor dynamic-bgp-peers` | Learned BGP peers. |
| `diagnose sys link-monitor filter` | Filter link-monitor |
| `diagnose sys link-monitor filter clear` | Clear all filters. |
| `diagnose sys link-monitor filter name <name>` | Link monitor names <name>. |
| `diagnose sys link-monitor interface <name> <childname>` | interface quality. |
| `diagnose sys link-monitor launch <entry name>` | Launching a link monitor entry manually. |
| `diagnose sys link-monitor reset-monitor <name>` | Reset link monitor statistics. |
| `diagnose sys link-monitor sdwan-hc <name> <seq>` | SD-WAN health-check monitors. |
| `diagnose sys link-monitor sdwan-service <name> <seq>` | SD-WAN rule monitors. |
| `diagnose sys link-monitor session-count <name>` | Session count. |
| `diagnose sys link-monitor shm-stats <name>` | Read link monitor statistics in SHM. |
| `diagnose sys link-monitor status <name \| all>` | status |
| `diagnose sys link-monitor suppress-bgp-route4 <src> <vrf> <suppress>` | Suppress BGP route. |
| `diagnose sys link-monitor suppress-bgp-route6 <src> <vrf> <suppress>` | Suppress BGP route. |
| `diagnose sys link-monitor tunnel <name \| all> <child name>` | tunnel |
| `diagnose sys link-monitor-passive` | Link Monitor passive. |
| `diagnose sys link-monitor-passive admin` | Passive reports measured by the kernel. |
| `diagnose sys link-monitor-passive admin dbg-rpt` | Mock kernel report. |
| `diagnose sys link-monitor-passive admin dbg-rpt reset <vf> <serial> <app_id> <intf> <origin>` | reset |
| `diagnose sys link-monitor-passive admin dbg-rpt retrans <vf> <serial> <app_id> <intf> <origin_cnt>` | retrans |
| `diagnose sys link-monitor-passive admin dbg-rpt rtt <vf> <serial> <app_id> <intf> <srt> <nrt>` | rtt |
| `diagnose sys link-monitor-passive admin delete <interface> <application>` | Delete a report. |
| `diagnose sys link-monitor-passive admin flush` | Flush all the reports. |
| `diagnose sys link-monitor-passive admin list <interface> <application> <application>` | List one or all the collected passive reports. |
| `diagnose sys link-monitor-passive admin list by-interface <interface>` | List passive reports and sort by interface. |
| `diagnose sys link-monitor-passive agent` | Passive reports measured by agents. |
| `diagnose sys link-monitor-passive agent agent-oif-map` | List agent and interface maps. |
| `diagnose sys link-monitor-passive agent flush` | Flush all the collected reports. |
| `diagnose sys link-monitor-passive agent flush-app` | Flush details of all the applications. |
| `diagnose sys link-monitor-passive agent list` | List all the collected reports. |
| `diagnose sys link-monitor-passive agent list-app` | List details of each application. |
| `diagnose sys link-monitor-passive agent send-report <src> <app_id> <app_name> <latency> <jitter>` | Mock an agent to send application performance. |
| `diagnose sys link-monitor-passive remote` | Passive reports measured by remote peer. |
| `diagnose sys link-monitor-passive remote list` | List one or all the collected reports. |
| `diagnose sys link-sync-group <name>` | Link sync group status. |
| `diagnose sys logdisk` | Display log disk status. |
| `diagnose sys logdisk purge-log-data` | Purge disk log data, including disk logs and FortiView data. |
| `diagnose sys logdisk quota` | Show log disk quota info. |
| `diagnose sys logdisk smart` | Show log disk S.M.A.R.T. info. |
| `diagnose sys logdisk status` | Display log disk status. |
| `diagnose sys logdisk status monitor` | Monitor log disk status. |
| `diagnose sys logdisk usage` | Show log disk stats. |
| `diagnose sys lte-modem` | lte-modem |
| `diagnose sys lte-modem data-session-info` | LTE Modem data session information |
| `diagnose sys lte-modem data-usage` | LTE Modem data usage |
| `diagnose sys lte-modem gps-info` | LTE Modem GPS information |
| `diagnose sys lte-modem info` | LTE Modem information |
| `diagnose sys lte-modem modem-details` | LTE Modem detailed information |
| `diagnose sys lte-modem signal-info` | LTE Modem signal information |
| `diagnose sys lte-modem sim-info` | LTE Modem SIM card information |
| `diagnose sys lte-modem traffic-status` | LTE Modem traffic status |
| `diagnose sys mcast-session` | multicast session |
| `diagnose sys mcast-session clear` | Clear the sessions defined by filter. |
| `diagnose sys mcast-session filter` | List session with filters. |
| `diagnose sys mcast-session filter clear` | Clear session filter. |
| `diagnose sys mcast-session filter clear dport` | Clear destination port filter. |
| `diagnose sys mcast-session filter clear dst` | Clear destination IP filter. |
| `diagnose sys mcast-session filter clear proto` | Clear protocol filter. |
| `diagnose sys mcast-session filter clear sintf` | Clear source interface filter. |
| `diagnose sys mcast-session filter clear sport` | Clear source port filter. |
| `diagnose sys mcast-session filter clear src` | Clear source IP filter. |
| `diagnose sys mcast-session filter clear vd` | Clear virtual domain filter. |
| `diagnose sys mcast-session filter dport <xxxx>` | Destination port. |
| `diagnose sys mcast-session filter dst <xxx.xxx.xxx.xxx>` | Destination IP address. |
| `diagnose sys mcast-session filter negate` | Inverse filter. |
| `diagnose sys mcast-session filter negate dport` | Inverse destination port. |
| `diagnose sys mcast-session filter negate dst` | Inverse destination IP. |
| `diagnose sys mcast-session filter negate proto` | Inverse protocol. |
| `diagnose sys mcast-session filter negate sintf` | Inverse source interface. |
| `diagnose sys mcast-session filter negate sport` | Inverse source port. |
| `diagnose sys mcast-session filter negate src` | Inverse source IP. |
| `diagnose sys mcast-session filter negate vd` | Inverse virtual domain. |
| `diagnose sys mcast-session filter proto <xx>` | Protocol number. |
| `diagnose sys mcast-session filter sintf <xxxx>` | Source interface. |
| `diagnose sys mcast-session filter src <xxx.xxx.xxx.xxx>` | Source IP address. |
| `diagnose sys mcast-session filter vd <xxx>` | Index of virtual domain. -1 matches all. |
| `diagnose sys mcast-session list` | List session. |
| `diagnose sys mcast-session stat` | Stat session. |
| `diagnose sys mcast-session6` | IPv6 multicast session. |
| `diagnose sys mcast-session6 clear` | Clear IPv6 multicast sessions defined by filter. |
| `diagnose sys mcast-session6 filter` | List IPv6 multicast session with filters. |
| `diagnose sys mcast-session6 filter clear` | Clear IPv6 multicast session filter. |
| `diagnose sys mcast-session6 filter clear dport` | Clear destination port filter. |
| `diagnose sys mcast-session6 filter clear dst` | Clear destination IP filter. |
| `diagnose sys mcast-session6 filter clear proto` | Clear protocol filter. |
| `diagnose sys mcast-session6 filter clear sintf` | Clear source interface filter. |
| `diagnose sys mcast-session6 filter clear sport` | Clear source port filter. |
| `diagnose sys mcast-session6 filter clear src` | Clear source IP filter. |
| `diagnose sys mcast-session6 filter clear vd` | Clear virtual domain filter. |
| `diagnose sys mcast-session6 filter dport <xxxx>` | Destination port. |
| `diagnose sys mcast-session6 filter dst <xxx.xxx.xxx.xxx>` | Destination IP address. |
| `diagnose sys mcast-session6 filter negate` | Inverse filter. |
| `diagnose sys mcast-session6 filter negate dport` | Inverse destination port. |
| `diagnose sys mcast-session6 filter negate dst` | Inverse destination IP. |
| `diagnose sys mcast-session6 filter negate proto` | Inverse protocol. |
| `diagnose sys mcast-session6 filter negate sintf` | Inverse source interface. |
| `diagnose sys mcast-session6 filter negate sport` | Inverse source port. |
| `diagnose sys mcast-session6 filter negate src` | Inverse source IP. |
| `diagnose sys mcast-session6 filter negate vd` | Inverse virtual domain. |
| `diagnose sys mcast-session6 filter proto <xx>` | Protocol number. |
| `diagnose sys mcast-session6 filter sintf <xxxxx>` | Source interface. |
| `diagnose sys mcast-session6 filter src <xxx.xxx.xxx.xxx>` | Source IP address. |
| `diagnose sys mcast-session6 filter vd <xxx>` | Index of virtual domain. -1 matches all. |
| `diagnose sys mcast-session6 list` | List IPv6 multicast session. |
| `diagnose sys mcast-session6 stat` | Stat IPv6 multicast session. |
| `diagnose sys modem` | modem |
| `diagnose sys modem cmd <at>` | cmd |
| `diagnose sys modem com` | Start a interactive session. |
| `diagnose sys modem detect` | detect |
| `diagnose sys modem external-modem` | Show external MODEM information. |
| `diagnose sys modem history` | List MODEM usage history. |
| `diagnose sys modem query <[0\|1]>` | Query information from external MODEM. |
| `diagnose sys modem reset` | Reset serial driver from external MODEM. |
| `diagnose sys mpstat <value>` | mpstat |
| `diagnose sys mpstat cpumask` | Profile which CPUs |
| `diagnose sys mqtt` | MQTT |
| `diagnose sys mqtt active-clients` | Show active clients information |
| `diagnose sys mqtt log` | Show MQTT log contents |
| `diagnose sys mqtt status` | MQTT detailed information |
| `diagnose sys mvl` | Marvell |
| `diagnose sys mvl clear` | Clear switch port counters |
| `diagnose sys mvl cli` | Enter CPSS command line |
| `diagnose sys mvl config` | Show switch port configurations |
| `diagnose sys mvl counters` | Show switch port counters |
| `diagnose sys mvl flow` | Dump of all flow-control related information |
| `diagnose sys mvl log` | Show CPSS log |
| `diagnose sys mvl packet-trace` | Show device packet counters |
| `diagnose sys mvl serdes-internal-access` | Accesses serdes internal register with interruptCode 0 and interruptData 0 |
| `diagnose sys mvl sharedmem` | Show shared memory |
| `diagnose sys mvl start` | Start Marvell CPSS |
| `diagnose sys mvl stats` | Show API stats |
| `diagnose sys mvl status` | Show interface PHY parameters and status |
| `diagnose sys mvl tail-drop` | Dump of all tail-drop related information |
| `diagnose sys mvl tail-drop-buff` | Show current number of allocated buffers per port, per traffic class |
| `diagnose sys mvl tail-drop-desc` | Show current number of allocated descriptors per port, per traffic class |
| `diagnose sys nmi-watchdog` | nmi-watchdog |
| `diagnose sys nmi-watchdog disable` | Disable NMI watchdog. |
| `diagnose sys nmi-watchdog enable` | Enable NMI watchdog. |
| `diagnose sys ntp` | NTP daemon command. |
| `diagnose sys ntp status` | List NTP servers information. |
| `diagnose sys pair` | Pair device. |
| `diagnose sys platform` | Platform information. |
| `diagnose sys platform info` | Information. |
| `diagnose sys print-conserve-info` | Print all real-time conserve related info. |
| `diagnose sys process` | Dump process stack. |
| `diagnose sys process daemon-auto-restart <action> <daemon>` | Set daemon respawn behaviour. |
| `diagnose sys process dump <pid>` | Dump process kernel stack. |
| `diagnose sys process nameof <integer>` | List name of process with a specific PID. |
| `diagnose sys process pidof <string>` | List PIDs of processes with a specific name. |
| `diagnose sys process pstack <pid>` | Dump process userspace stack. |
| `diagnose sys process sock-mem` | Show process socket mem usage. |
| `diagnose sys process socket <socket-inode>` | Find PID of processes which owns the socket. |
| `diagnose sys process trace` | Sample process instructions. |
| `diagnose sys profile` | kernel profiling |
| `diagnose sys profile cpumask` | profile which CPUs |
| `diagnose sys profile module` | show kernel module |
| `diagnose sys profile show` | show kernel profiling result |
| `diagnose sys profile show detail` | show detail of kernel profiling |
| `diagnose sys profile show order` | order kernel profiling result |
| `diagnose sys profile start` | start kernel profiling data |
| `diagnose sys profile step <Integer>` | set profile step |
| `diagnose sys profile stop` | copy kernel profiling data |
| `diagnose sys profile sysmap` | show kernel sysmap |
| `diagnose sys proxy` | Proxy diagnostics. |
| `diagnose sys proxy bypass` | Bypass setting. |
| `diagnose sys proxy bypass clear` | Clear bypass settings. |
| `diagnose sys proxy bypass disable` | Disable bypass setiings. |
| `diagnose sys proxy bypass disable category` | Disable category bypass. |
| `diagnose sys proxy bypass disable category all` | Bypass all. |
| `diagnose sys proxy bypass disable category ssl` | Bypass SSL (no crypto, no utm). |
| `diagnose sys proxy bypass disable category utm` | Bypass UTM (crypto, no utm). |
| `diagnose sys proxy bypass disable protocol` | Disable protocol bypass. |
| `diagnose sys proxy bypass disable protocol all` | All proxy protocols |
| `diagnose sys proxy bypass disable protocol ftp` | FTP(S) protocol |
| `diagnose sys proxy bypass disable protocol imap` | IMAP(S) protocol |
| `diagnose sys proxy bypass disable protocol nntp` | NNTP protocol |
| `diagnose sys proxy bypass disable protocol pop3` | POP3(S) protocol |
| `diagnose sys proxy bypass disable protocol smtp` | SMTP(S) protocol |
| `diagnose sys proxy bypass enable` | Enable bypass settings. |
| `diagnose sys proxy bypass enable category` | Enable category bypass. |
| `diagnose sys proxy bypass enable category all` | Bypass all. |
| `diagnose sys proxy bypass enable category ssl` | Bypass SSL (no crypto, no utm). |
| `diagnose sys proxy bypass enable category utm` | Bypass UTM (crypto, no utm). |
| `diagnose sys proxy bypass enable protocol` | Enable protocol bypass. |
| `diagnose sys proxy bypass enable protocol all` | All proxy protocols |
| `diagnose sys proxy bypass enable protocol ftp` | FTP(S) protocol |
| `diagnose sys proxy bypass enable protocol imap` | IMAP(S) protocol |
| `diagnose sys proxy bypass enable protocol nntp` | NNTP protocol |
| `diagnose sys proxy bypass enable protocol pop3` | POP3(S) protocol |
| `diagnose sys proxy bypass enable protocol smtp` | SMTP(S) protocol |
| `diagnose sys proxy bypass show` | Show bypass settings. |
| `diagnose sys proxy certificate-blocklist` | Certificate blocklist diagnostics. |
| `diagnose sys proxy certificate-blocklist flush` | Flush certificate blocklist database. |
| `diagnose sys proxy certificate-blocklist status` | Display per worker certificate blocklist status. |
| `diagnose sys proxy debug-filter` | Filter for displaying debug information. |
| `diagnose sys proxy debug-filter clear` | Erase the current filter. |
| `diagnose sys proxy debug-filter list` | Display the current filter. |
| `diagnose sys proxy debug-filter src <ip-address>` | Source address range to filter by. |
| `diagnose sys proxy filter` | Diagnostics filter. |
| `diagnose sys proxy filter clear` | Clear the current filter. |
| `diagnose sys proxy filter list` | Display the current filter. |
| `diagnose sys proxy filter negate` | Negate the specified filter parameter. |
| `diagnose sys proxy filter negate vd` | Negate virtual domain. |
| `diagnose sys proxy filter negate worker` | Negate worker ID. |
| `diagnose sys proxy filter vd <index>` | Index of virtual domain. -1 matches all. |
| `diagnose sys proxy filter worker <id>` | ID of worker or "m" for manager. Invalid ID matches all. |
| `diagnose sys proxy log` | Logging diagnostics. |
| `diagnose sys proxy log filter` | Debug log filter. |
| `diagnose sys proxy log filter clear` | Clear the current filter. |
| `diagnose sys proxy log filter list` | Display the current filter. |
| `diagnose sys proxy log filter negate` | Negate the specified filter parameter. |
| `diagnose sys proxy log filter negate vd` | Negate virtual domain. |
| `diagnose sys proxy log filter negate worker` | Negate worker ID. |
| `diagnose sys proxy log filter vd <index>` | Index of virtual domain. -1 matches all. |
| `diagnose sys proxy log filter worker <id>` | ID of worker or "m" for manager. Invalid ID matches all. |
| `diagnose sys proxy log-debug <integer>` | Enable/disable sys proxy log on console. |
| `diagnose sys proxy memory` | Memory configuration |
| `diagnose sys proxy memory allocator` | Show the current memory allocator |
| `diagnose sys proxy memory conserve` | Enter/exit conserve mode. |
| `diagnose sys proxy memory conserve enter` | Enter conserve mode. |
| `diagnose sys proxy memory conserve exit` | Exit conserve mode. |
| `diagnose sys proxy memory extreme_low_mem` | Enter/exit extreme low memory. |
| `diagnose sys proxy memory extreme_low_mem enter` | Enter extreme low memory. |
| `diagnose sys proxy memory extreme_low_mem exit` | Exit extreme low memory. |
| `diagnose sys proxy memory jemalloc` | Use jemalloc for memory allocation |
| `diagnose sys proxy memory malloc` | Use malloc for memory allocation |
| `diagnose sys proxy memory usage` | Per-worker memory allocation statistics |
| `diagnose sys proxy restart` | Restart proxy. |
| `diagnose sys proxy simulate-error` | Error test options. |
| `diagnose sys proxy simulate-error scan-drop` | Enable/disable proxy error scan drop. |
| `diagnose sys proxy simulate-error scan-drop disable` | Disable scan-drop (default) |
| `diagnose sys proxy simulate-error scan-drop enable` | Enable scan-drop |
| `diagnose sys proxy simulate-error status` | Display per worker error test options. |
| `diagnose sys proxy socket-options` | Socket options configuration |
| `diagnose sys proxy socket-options linger` | SO_LINGER socket option |
| `diagnose sys proxy socket-options linger disable` | Disable SO_LINGER |
| `diagnose sys proxy socket-options linger enable` | Enable SO_LINGER |
| `diagnose sys proxy socket-options nagle` | SSL TCP_NODELAY socket option |
| `diagnose sys proxy socket-options nagle disable` | Disable TCP_NODELAY for SSL connections (Default) |
| `diagnose sys proxy socket-options nagle enable` | Enable TCP_NODELAY for SSL connections |
| `diagnose sys proxy socket-options status` | Display per worker socket options |
| `diagnose sys proxy ssl` | SSL options |
| `diagnose sys proxy ssl bypass` | Ssl bypass cache |
| `diagnose sys proxy ssl bypass flush` | Flush ssl bypass cache |
| `diagnose sys proxy ssl bypass list` | List ssl bypass cache |
| `diagnose sys proxy ssl crypto` | Set hardware crypto mode |
| `diagnose sys proxy ssl crypto async` | Asynchronous hardware crypto |
| `diagnose sys proxy ssl crypto sync` | Synchronous hardware crypto |
| `diagnose sys proxy ssl exempt` | Ssl exempt cache |
| `diagnose sys proxy ssl exempt flush` | Flush ssl exempt cache |
| `diagnose sys proxy ssl exempt list` | List ssl exempt cache |
| `diagnose sys proxy ssl rsa-blinding` | Set RSA blinding |
| `diagnose sys proxy ssl rsa-blinding off` | RSA blinding off |
| `diagnose sys proxy ssl rsa-blinding on` | RSA blinding on |
| `diagnose sys proxy ssl session` | List of current SSL sessions |
| `diagnose sys proxy stats` | Proxy statistics. |
| `diagnose sys proxy stats all` | Per-process proxy statistics. |
| `diagnose sys proxy stats clear` | Clear proxy statistics. |
| `diagnose sys proxy stats debug` | Debug sink statistics |
| `diagnose sys proxy stats list` | Summarized proxy statistics. |
| `diagnose sys proxy stats protocol` | Per-process proxy worker protocol statistics. |
| `diagnose sys proxy stats vdom` | Proxy vdom statistics. |
| `diagnose sys proxy stats vdom all` | Proxy per-vdom statistics. |
| `diagnose sys proxy stats vdom list` | List current vdoms. |
| `diagnose sys proxy stats vdom summary` | Summarized vdom proxy statistics. |
| `diagnose sys proxy valgrind` | Valgrind analysis. |
| `diagnose sys proxy valgrind disable` | Force daemon to restart. |
| `diagnose sys proxy valgrind enable` | Force daemon to restart. |
| `diagnose sys proxy valgrind log` | Valgrind logs. |
| `diagnose sys proxy valgrind log clear` | Clear logs. |
| `diagnose sys proxy valgrind log show` | Show logs. |
| `diagnose sys proxy valgrind memcheck` | Force daemon to restart. |
| `diagnose sys proxy valgrind memcheck_less` | Force daemon to restart. |
| `diagnose sys proxy valgrind status` | Show valgrind status. |
| `diagnose sys ptp` | PTP daemon command. |
| `diagnose sys ptp status` | List PTP information. |
| `diagnose sys read-conserve-info` | Read existing conserve related info from disk. |
| `diagnose sys route_tag` | route-tag. |
| `diagnose sys route_tag flush <route-tag>` | Flush route tag address. |
| `diagnose sys route_tag list <route-tag>` | Show route tag address. |
| `diagnose sys route_tag summary` | route tag address summary. |
| `diagnose sys saml` | SAML diagnostics. |
| `diagnose sys saml metadata` | Test metadata. |
| `diagnose sys scanunit` | Scanunit diagnostics. |
| `diagnose sys scanunit auto-restart` | Auto-restart settings. |
| `diagnose sys scanunit auto-restart requests <Integer>` | Number of scan requests before restarting. |
| `diagnose sys scanunit auto-restart reset` | Reset auto restart settings. |
| `diagnose sys scanunit auto-restart status` | Show auto restart settings. |
| `diagnose sys scanunit auto-restart time <Integer>` | Minimum interval in seconds between restarting workers. |
| `diagnose sys scanunit av` | Configure scanunit av settings. |
| `diagnose sys scanunit av filetype-reuse` | Enable/disable AV filetype reuse. |
| `diagnose sys scanunit av filetype-reuse disable` | Disable scanunit AV filetype reuse. |
| `diagnose sys scanunit av filetype-reuse enable` | Enable scanunit AV filetype reuse. |
| `diagnose sys scanunit av reload-avdb` | Reload AVDB. |
| `diagnose sys scanunit av reload-aveng` | Reload AV engine. |
| `diagnose sys scanunit av reload-fsa-ext` | Reload FSA extensions list. |
| `diagnose sys scanunit bypass` | Bypass setting. |
| `diagnose sys scanunit bypass clear` | Clear bypass settings. |
| `diagnose sys scanunit bypass disable` | Disable bypass setiings. |
| `diagnose sys scanunit bypass disable category` | Disable category bypass. |
| `diagnose sys scanunit bypass disable category all` | Bypass all. |
| `diagnose sys scanunit bypass disable category av-engine` | Bypass AV engine. |
| `diagnose sys scanunit bypass disable category scanunit` | Bypass scanunit. |
| `diagnose sys scanunit bypass disable protocol` | Disable protocol bypass. |
| `diagnose sys scanunit bypass disable protocol all` | All proxy protocols |
| `diagnose sys scanunit bypass disable protocol cifs` | CIFS protocol |
| `diagnose sys scanunit bypass disable protocol ftp` | FTP(S) protocol |
| `diagnose sys scanunit bypass disable protocol http` | HTTP(S) protocol |
| `diagnose sys scanunit bypass disable protocol imap` | IMAP(S) protocol |
| `diagnose sys scanunit bypass disable protocol nntp` | NNTP protocol |
| `diagnose sys scanunit bypass disable protocol pop3` | POP3(S) protocol |
| `diagnose sys scanunit bypass disable protocol smtp` | SMTP(S) protocol |
| `diagnose sys scanunit bypass enable` | Enable bypass settings. |
| `diagnose sys scanunit bypass enable category` | Enable category bypass. |
| `diagnose sys scanunit bypass enable category all` | Bypass all. |
| `diagnose sys scanunit bypass enable category av-engine` | Bypass AV engine. |
| `diagnose sys scanunit bypass enable category scanunit` | Bypass scanunit. |
| `diagnose sys scanunit bypass enable protocol` | Enable protocol bypass. |
| `diagnose sys scanunit bypass enable protocol all` | All proxy protocols |
| `diagnose sys scanunit bypass enable protocol cifs` | CIFS protocol |
| `diagnose sys scanunit bypass enable protocol ftp` | FTP(S) protocol |
| `diagnose sys scanunit bypass enable protocol http` | HTTP(S) protocol |
| `diagnose sys scanunit bypass enable protocol imap` | IMAP(S) protocol |
| `diagnose sys scanunit bypass enable protocol nntp` | NNTP protocol |
| `diagnose sys scanunit bypass enable protocol pop3` | POP3(S) protocol |
| `diagnose sys scanunit bypass enable protocol smtp` | SMTP(S) protocol |
| `diagnose sys scanunit bypass show` | Show bypass settings. |
| `diagnose sys scanunit cache` | Scanunit cache settings. |
| `diagnose sys scanunit cache clear` | Clear all cache entries. |
| `diagnose sys scanunit cache insert <size> <prefilter> <sha256>` | Insert an entry. |
| `diagnose sys scanunit cache insert-many <count>` | Insert several entries. |
| `diagnose sys scanunit cache list [id] [inactive]` | List all cache entries. |
| `diagnose sys scanunit cfg` | Cached configuration. |
| `diagnose sys scanunit cfg clear` | Clear cached configuration. |
| `diagnose sys scanunit cfg list` | List the key for each cached configuration entry. |
| `diagnose sys scanunit crash-dump` | Enable/disable crash dump. |
| `diagnose sys scanunit crash-dump clear` | Clear scanunit crash dump. |
| `diagnose sys scanunit crash-dump disable` | Disable scanunit crash dump. |
| `diagnose sys scanunit crash-dump enable` | Enable scanunit crash dump. |
| `diagnose sys scanunit crash-dump read` | Read the last crash dump. |
| `diagnose sys scanunit debug` | Debug settings. |
| `diagnose sys scanunit debug all <status>` | Enable all debug categories. |
| `diagnose sys scanunit debug analytics <status>` | Enable analytics category. |
| `diagnose sys scanunit debug antispam <status>` | Enable antispam category. |
| `diagnose sys scanunit debug cache <status>` | Enable cache category. |
| `diagnose sys scanunit debug daemon <status>` | Enable scanunit daemon category. |
| `diagnose sys scanunit debug dlp <status>` | Enable DLP category. |
| `diagnose sys scanunit debug dlp-engine <status>` | Enable DLP engine-related messages. |
| `diagnose sys scanunit debug fhl <status>` | Enable FHL category. |
| `diagnose sys scanunit debug icb <status>` | Enable ICB category. |
| `diagnose sys scanunit debug icb-request <status>` | Enable ICB request data category. |
| `diagnose sys scanunit debug level` | Set debug level. |
| `diagnose sys scanunit debug level error` | Error level. |
| `diagnose sys scanunit debug level info` | Info level. |
| `diagnose sys scanunit debug level verbose` | Verbose level. |
| `diagnose sys scanunit debug level warning` | Warning level. |
| `diagnose sys scanunit debug quarantine <status>` | Enable quarantine category. |
| `diagnose sys scanunit debug reset` | Reset debug category and level. |
| `diagnose sys scanunit debug sane <status>` | Enable a sane group of categories. |
| `diagnose sys scanunit debug show` | Show current debug settings. |
| `diagnose sys scanunit debug start` | Force start scanunit debug connection. |
| `diagnose sys scanunit debug stop` | Force stop scanunit debug connection. |
| `diagnose sys scanunit dlp` | DLP data size scanning threshold settings. |
| `diagnose sys scanunit dlp config` | Commands for building the dlp config. |
| `diagnose sys scanunit dlp config build` | Rebuild the dlp config. |
| `diagnose sys scanunit dlp config status` | Show the current status of the dlp builder. |
| `diagnose sys scanunit dlp config term` | Terminate the dlp config builder process, if running. |
| `diagnose sys scanunit dlp reset` | Reset DLP data size scanning threshold value. |
| `diagnose sys scanunit dlp status` | Show DLP data size scanning threshold value. |
| `diagnose sys scanunit dlp threshold <Integer>` | Set DLP data size scanning threshold in bytes (0 = default). |
| `diagnose sys scanunit file-hash` | File hash list. |
| `diagnose sys scanunit file-hash list` | List malware hashes. |
| `diagnose sys scanunit file-hash list all` | List all malware hashes. |
| `diagnose sys scanunit file-hash list md5` | List md5 malware hashes. |
| `diagnose sys scanunit file-hash list sha1` | List sha1 malware hashes. |
| `diagnose sys scanunit file-hash list sha256` | List sha256 malware hashes. |
| `diagnose sys scanunit file-hash query` | Query a malware hash. |
| `diagnose sys scanunit file-hash query md5 <value>` | Query an md5 malware hash. |
| `diagnose sys scanunit file-hash query sha1 <value>` | Query a sha1 malware hash. |
| `diagnose sys scanunit file-hash query sha256 <value>` | Query a sha256 malware hash. |
| `diagnose sys scanunit file-hash status` | File hash database status. |
| `diagnose sys scanunit filter` | Diagnostics filter. |
| `diagnose sys scanunit filter clear` | Clear the current filter. |
| `diagnose sys scanunit filter list` | Display the current filter. |
| `diagnose sys scanunit filter negate` | Negate the specified filter parameter. |
| `diagnose sys scanunit filter negate vd` | Negate virtual domain. |
| `diagnose sys scanunit filter negate worker` | Negate worker ID. |
| `diagnose sys scanunit filter vd <index>` | Index of virtual domain. -1 matches all. |
| `diagnose sys scanunit filter worker <id>` | ID of worker or "m" for manager. Invalid ID matches all. |
| `diagnose sys scanunit info` | Scanunit process info. |
| `diagnose sys scanunit info shared_status` | Print contents of shared status. |
| `diagnose sys scanunit log` | Logging diagnostics. |
| `diagnose sys scanunit log filter` | Debug log filter. |
| `diagnose sys scanunit log filter clear` | Clear the current filter. |
| `diagnose sys scanunit log filter list` | Display the current filter. |
| `diagnose sys scanunit log filter negate` | Negate the specified filter parameter. |
| `diagnose sys scanunit log filter negate vd` | Negate virtual domain. |
| `diagnose sys scanunit log filter negate worker` | Negate worker ID. |
| `diagnose sys scanunit log filter vd <index>` | Index of virtual domain. -1 matches all. |
| `diagnose sys scanunit log filter worker <id>` | ID of worker or "m" for manager. Invalid ID matches all. |
| `diagnose sys scanunit memory` | Memory configuration |
| `diagnose sys scanunit memory conserve` | Enter/exit conserve mode. |
| `diagnose sys scanunit memory conserve enter` | Enter conserve mode. |
| `diagnose sys scanunit memory conserve exit` | Exit conserve mode. |
| `diagnose sys scanunit restart <which>` | Restart scanunit. |
| `diagnose sys scanunit simulate-crash` | Simulate scanunit crashes. |
| `diagnose sys scanunit simulate-crash lockup-workers worker <id>` | worker Lock up worker <id>. |
| `diagnose sys scanunit simulate-crash lockup-workers all` | Lock up all workers. |
| `diagnose sys scanunit simulate-error` | Simulate scanunit errors. |
| `diagnose sys scanunit simulate-error av-engine-delay <Integer>` | Add delay in AV engine filetype callback |
| `diagnose sys scanunit simulate-error av-error <Integer>` | Simulate AV engine error codes |
| `diagnose sys scanunit simulate-error av-status <Integer>` | Simulate AV engine status codes. |
| `diagnose sys scanunit simulate-error cdr-error` | Simulate CDR engine internal error when active content detected. |
| `diagnose sys scanunit simulate-error pickup-delay <Integer>` | Add delay in scanunit worker request pickup |
| `diagnose sys scanunit simulate-error reset` | Reset all error simulation settings. |
| `diagnose sys scanunit simulate-error scan-error-code <Integer>` | Simulate scanunit scan error. |
| `diagnose sys scanunit simulate-error status` | Show error simulation settings. |
| `diagnose sys scanunit stats` | Statistics. |
| `diagnose sys scanunit stats all` | Per-process statistics. |
| `diagnose sys scanunit stats builder` | scanunit builder statistics. |
| `diagnose sys scanunit stats clear` | Clear all statistics. |
| `diagnose sys scanunit stats config` | Config process statistics. |
| `diagnose sys scanunit stats crash` | Crash process statistics. |
| `diagnose sys scanunit stats debug` | Debug process statistics. |
| `diagnose sys scanunit stats list` | List statistics. |
| `diagnose sys scanunit stats manager` | scanunit manager statistics. |
| `diagnose sys scanunit stats worker` | scanunit worker statistics. |
| `diagnose sys scanunit valgrind` | Valgrind analysis. |
| `diagnose sys scanunit valgrind disable` | Force daemon to restart. |
| `diagnose sys scanunit valgrind enable` | Force daemon to restart. |
| `diagnose sys scanunit valgrind log` | Valgrind logs. |
| `diagnose sys scanunit valgrind log clear` | Clear logs. |
| `diagnose sys scanunit valgrind log show` | Show logs. |
| `diagnose sys scanunit valgrind memcheck` | Force daemon to restart. |
| `diagnose sys scanunit valgrind memcheck_less` | Force daemon to restart. |
| `diagnose sys scanunit valgrind status` | Show valgrind status. |
| `diagnose sys scanunit vdom-stats` | Current VDOM statistics. |
| `diagnose sys scanunit vdom-stats all` | List all VDOM statistics. |
| `diagnose sys scanunit vdom-stats clear` | Clear current VDOM statistics. |
| `diagnose sys scanunit vdom-stats clear-all` | Clear all VDOM statistics. |
| `diagnose sys scanunit vdom-stats list` | List current VDOM statistics. |
| `diagnose sys scanunit watchdog-override` | Configure scanunit manager watchdog override. |
| `diagnose sys scanunit watchdog-override disable` | Disable watchdog override. |
| `diagnose sys scanunit watchdog-override enable` | Enable watchdog override. |
| `diagnose sys scanunit watchdog-override interval <time>` | Set watchdog override interval. |
| `diagnose sys sccp-proxy` | SCCP proxy diagnostics. |
| `diagnose sys sccp-proxy debug-console` | Debug consoles. |
| `diagnose sys sccp-proxy phone` | SCCP phones. |
| `diagnose sys sccp-proxy phone list` | List SCCP phones. |
| `diagnose sys sccp-proxy redirect` | Redirects |
| `diagnose sys sccp-proxy redirect list` | List SIP redirects. |
| `diagnose sys sccp-proxy restart` | Restart SIP and SCCP. |
| `diagnose sys sccp-proxy stats` | SCCP statistics. |
| `diagnose sys sccp-proxy stats clear` | Clear SCCP statistics. |
| `diagnose sys sccp-proxy stats list` | List SCCP statistics. |
| `diagnose sys sccp-proxy stats mem` | Memory usage. |
| `diagnose sys sccp-proxy stats mem full` | Memory usage details. |
| `diagnose sys sccp-proxy stats mem summary` | Memory usage summary. |
| `diagnose sys sccp-proxy stats proto` | SCCP proxy general protocol statistics summary. |
| `diagnose sys sccp-proxy valgrind` | Valgrind analysis. |
| `diagnose sys sccp-proxy valgrind disable` | Force daemon to restart. |
| `diagnose sys sccp-proxy valgrind enable` | Force daemon to restart. |
| `diagnose sys sccp-proxy valgrind log` | Valgrind logs. |
| `diagnose sys sccp-proxy valgrind log clear` | Clear logs. |
| `diagnose sys sccp-proxy valgrind log show` | Show logs. |
| `diagnose sys sccp-proxy valgrind memcheck` | Force daemon to restart. |
| `diagnose sys sccp-proxy valgrind memcheck_less` | Force daemon to restart. |
| `diagnose sys sccp-proxy valgrind status` | Show valgrind status. |
| `diagnose sys sdn` | SDN Connector diagnostics. |
| `diagnose sys sdn cache <sdn-data-type> <sdn-connector-name>` | Show SDN Connector cache. |
| `diagnose sys sdn status <sdn-connector-name> <server-ip-address>` | Show SDN Connector status. |
| `diagnose sys sdwan` | SD-WAN. |
| `diagnose sys sdwan advpn <num-info>` | Show health check info of advpn in SD-WAN. |
| `diagnose sys sdwan advpn-session` | Show advpn session info. |
| `diagnose sys sdwan bill` | Bill. |
| `diagnose sys sdwan bill clear` | Clear bill data. |
| `diagnose sys sdwan bill member <seq-num>` | Show member bill data. |
| `diagnose sys sdwan bill save` | Save bill data. |
| `diagnose sys sdwan duplication` | Show duplicated members info. |
| `diagnose sys sdwan health-check` | Health Check. |
| `diagnose sys sdwan health-check filter` | Filter health-check |
| `diagnose sys sdwan health-check filter clear` | Clear all filters. |
| `diagnose sys sdwan health-check filter member <member>` | Member sequence numbers <seq>. |
| `diagnose sys sdwan health-check filter name <name>` | Health Check names <name>. |
| `diagnose sys sdwan health-check remote <name> <seq-num>` | Remote health check. |
| `diagnose sys sdwan health-check status <name>` | Health Check Status. |
| `diagnose sys sdwan internet-service-app-ctrl-3t-set <ctrl-app-id> <ip> <proto> <port>` | Set application control Internet Service 3T Info: ctrl-app-id, IP address, protocol & port |
| `diagnose sys sdwan internet-service-app-ctrl-3t-unset <ctrl-app-id> <ip> <proto> <port>` | Unset application control Internet Service 3T Info: ctrl-app-id, IP address, protocol & port |
| `diagnose sys sdwan internet-service-app-ctrl-flush` | Flush application control Internet Service. |
| `diagnose sys sdwan internet-service-app-ctrl-list` | Show application control Internet Service ID list. |
| `diagnose sys sdwan internet-service-app-ctrl-list app-id <app-id>` | Show application control Internet Service ID info of one given application id. |
| `diagnose sys sdwan internet-service-app-ctrl-list cat-id <cat-id>` | Show application control Internet Service ID info of one given application category id. |
| `diagnose sys sdwan internet-service-app-ctrl6-3t-set <ctrl-app-id> <ip> <proto> <port>` | Set application control6 Internet Service 3T Info: ctrl-app-id, IP address, protocol & port |
| `diagnose sys sdwan internet-service-app-ctrl6-3t-unset <ctrl-app-id> <ip> <proto> <port>` | Unset application control6 Internet Service 3T Info: ctrl-app-id, IP address, protocol & port |
| `diagnose sys sdwan internet-service-app-ctrl6-flush` | Flush application control Internet Service6. |
| `diagnose sys sdwan internet-service-app-ctrl6-list` | Show application control Internet Service6 ID list. |
| `diagnose sys sdwan internet-service-app-ctrl6-list app-id <app-id>` | Show application control Internet Service6 ID info of one given application id. |
| `diagnose sys sdwan internet-service-app-ctrl6-list cat-id <cat-id>` | Show application control Internet Service6 ID info of one given application category id. |
| `diagnose sys sdwan intf-sla-log <name>` | Show details of interface quality information. |
| `diagnose sys sdwan log <service-id>` | Log. |
| `diagnose sys sdwan member <seq-num>` | Member. |
| `diagnose sys sdwan neighbor <name>` | Neighbor. |
| `diagnose sys sdwan reset` | Reset SD-WAN. |
| `diagnose sys sdwan route <seq-num>` | Dump SD-WAN routes. |
| `diagnose sys sdwan route6 <seq-num>` | Dump IPv6 SD-WAN routes. |
| `diagnose sys sdwan service4 <id>` | IPv4 Service. |
| `diagnose sys sdwan service6 <id>` | IPv6 Service. |
| `diagnose sys sdwan sla-log <name> <seq-num> <childname>` | Show details of health-check quality information in last 10 minutes |
| `diagnose sys sdwan zone` | Dump sdwan zone info in kernel. |
| `diagnose sys server-probe` | Server probe. |
| `diagnose sys server-probe response` | Probe response. |
| `diagnose sys service-communication` | Show historical statistics for communication with FortiGuard services. |
| `diagnose sys session` | IPv4 session. |
| `diagnose sys session clear` | Clear the sessions defined by filter. |
| `diagnose sys session exp-stat` | Expectation session statistics. |
| `diagnose sys session filter` | List session with filters. |
| `diagnose sys session filter clear` | Clear session filter. |
| `diagnose sys session filter clear dintf` | Clear destination interface filter. |
| `diagnose sys session filter clear dport` | Clear destination port filter. |
| `diagnose sys session filter clear dst` | Clear destination IP filter. |
| `diagnose sys session filter clear duration` | Clear duration filter. |
| `diagnose sys session filter clear expire` | Clear expire filter. |
| `diagnose sys session filter clear ngfw-id` | Clear security policy ID filter. |
| `diagnose sys session filter clear nport` | clear NAT'd source port filter |
| `diagnose sys session filter clear nsrc` | clear NAT'd source IP filter |
| `diagnose sys session filter clear policy` | Clear policy ID filter. |
| `diagnose sys session filter clear proto` | Clear protocol filter. |
| `diagnose sys session filter clear proto-state` | Clear protocol state filter. |
| `diagnose sys session filter clear session-state1` | Clear session-state1 filter. |
| `diagnose sys session filter clear session-state2` | Clear session-state2 filter. |
| `diagnose sys session filter clear sintf` | Clear source interface filter. |
| `diagnose sys session filter clear sport` | Clear source port filter. |
| `diagnose sys session filter clear src` | Clear source IP filter. |
| `diagnose sys session filter clear vd` | Clear virtual domain filter. |
| `diagnose sys session filter dintf <xxxx>` | Destination interface. |
| `diagnose sys session filter dport <xxxx>` | Destination port. |
| `diagnose sys session filter dst <xxx.xxx.xxx.xxx>` | Destination IP address. |
| `diagnose sys session filter duration <xxx>` | Size duration |
| `diagnose sys session filter expire <xxx>` | expire |
| `diagnose sys session filter ext-dst <xxx.xxx.xxx.xxx>` | Add a destination address to the extended match list. |
| `diagnose sys session filter ext-src <xxx.xxx.xxx.xxx>` | Add a source address to the extended match list. |
| `diagnose sys session filter ext-src-negate <xxx.xxx.xxx.xxx>` | Add a source address to the negated extended match list. |
| `diagnose sys session filter negate` | Inverse filter. |
| `diagnose sys session filter negate dintf` | Inverse destination interface. |
| `diagnose sys session filter negate dport` | Inverse destination port. |
| `diagnose sys session filter negate dst` | Inverse destination IP. |
| `diagnose sys session filter negate duration` | Inverse duration. |
| `diagnose sys session filter negate expire` | Inverse expire. |
| `diagnose sys session filter negate ngfw-id` | Inverse security policy ID. |
| `diagnose sys session filter negate nport` | inverse NAT'd source port |
| `diagnose sys session filter negate nsrc` | inverse NAT'd source IP |
| `diagnose sys session filter negate policy` | Inverse policy ID. |
| `diagnose sys session filter negate proto` | Inverse protocol. |
| `diagnose sys session filter negate proto-state` | Inverse protocol state. |
| `diagnose sys session filter negate session-state1` | Inverse session-state1. |
| `diagnose sys session filter negate session-state2` | Inverse session-state2. |
| `diagnose sys session filter negate sintf` | Inverse source interface. |
| `diagnose sys session filter negate sport` | Inverse source port. |
| `diagnose sys session filter negate src` | Inverse source IP. |
| `diagnose sys session filter negate vd` | Inverse virtual domain. |
| `diagnose sys session filter ngfw-id <xxx>` | Security policy ID. |
| `diagnose sys session filter nport <xxxx>` | NAT'd source port |
| `diagnose sys session filter nsrc <xxx.xxx.xxx.xxx>` | NAT'd source ip address |
| `diagnose sys session filter proto <xx>` | Protocol number. |
| `diagnose sys session filter proto-state <x>` | Protocol state. |
| `diagnose sys session filter session-state1 <x>` | Session state1. |
| `diagnose sys session filter session-state2 <x>` | Session state2. |
| `diagnose sys session filter sintf <xxxx>` | Source interface. |
| `diagnose sys session filter sport <xxxx>` | Source port. |
| `diagnose sys session filter src <xxx.xxx.xxx.xxx>` | Source IP address. |
| `diagnose sys session filter vd <xxx>` | Index of virtual domain. -1 matches all. |
| `diagnose sys session filter vd-name <...>` | Name of virtual domain. -1 or "any" matches all. |
| `diagnose sys session full-stat` | Fully stat session. |
| `diagnose sys session help` | Session help. |
| `diagnose sys session help add <name> <protocol> <port>` | Add session help. |
| `diagnose sys session help delete <protocol> <port>` | Delete session help. |
| `diagnose sys session help list` | List session help. |
| `diagnose sys session help stats` | Session help diagnostics. |
| `diagnose sys session help stats ftp` | FTP statistics. |
| `diagnose sys session help stats pptp` | PPTP statistics. |
| `diagnose sys session help stats rtsp` | RTSP statistics. |
| `diagnose sys session help stats tftp` | TFTP statistics. |
| `diagnose sys session list` | List session. |
| `diagnose sys session list expectation` | List expectation session. |
| `diagnose sys session stat` | Stat session. |
| `diagnose sys session sync` | List session sync. |
| `diagnose sys session sync reset` | Reset session sync. |
| `diagnose sys session ttl` | TTL session. |
| `diagnose sys session6` | IPv6 session. |
| `diagnose sys session6 clear` | Clear IPv6 sessions defined by filter. |
| `diagnose sys session6 exp-stat` | Expectation session statistics. |
| `diagnose sys session6 filter` | List IPv6 session with filters. |
| `diagnose sys session6 filter clear` | Clear IPv6 session filter. |
| `diagnose sys session6 filter clear dintf` | Clear destination interface filter. |
| `diagnose sys session6 filter clear dport` | Clear destination port filter. |
| `diagnose sys session6 filter clear dst` | Clear destination IP filter. |
| `diagnose sys session6 filter clear duration` | Clear duration filter. |
| `diagnose sys session6 filter clear expire` | Clear expire filter. |
| `diagnose sys session6 filter clear ngfw-id` | Clear security policy ID filter. |
| `diagnose sys session6 filter clear nport` | Clear NAT'd source port filter. |
| `diagnose sys session6 filter clear nsrc` | Clear NAT'd source IP filter. |
| `diagnose sys session6 filter clear policy` | Clear policy ID filter. |
| `diagnose sys session6 filter clear proto` | Clear protocol filter. |
| `diagnose sys session6 filter clear proto-state` | Clear protocol state filter. |
| `diagnose sys session6 filter clear session-state1` | Clear session-state1 filter. |
| `diagnose sys session6 filter clear session-state2` | Clear session-state2 filter. |
| `diagnose sys session6 filter clear sintf` | Clear source interface filter. |
| `diagnose sys session6 filter clear sport` | Clear source port filter. |
| `diagnose sys session6 filter clear src` | Clear source IP filter. |
| `diagnose sys session6 filter clear vd` | Clear virtual domain filter. |
| `diagnose sys session6 filter dintf <xxxxx>` | Destination interface. |
| `diagnose sys session6 filter dport <xxxx>` | Destination port. |
| `diagnose sys session6 filter dst <xxx:xxx::xxx:xxx>` | Destination IP address. |
| `diagnose sys session6 filter duration <xxx>` | Size duration |
| `diagnose sys session6 filter expire <xxx>` | expire |
| `diagnose sys session6 filter ext-dst <xxx:xxx::xxx:xxx>` | Add a destination address to the extended match list. |
| `diagnose sys session6 filter ext-src <xxx:xxx::xxx:xxx>` | Add a source address to the extended match list. |
| `diagnose sys session6 filter ext-src-negate <xxx:xxx::xxx:xxx>` | Add a source address to the negated extended match list. |
| `diagnose sys session6 filter negate` | Inverse filter. |
| `diagnose sys session6 filter negate dintf` | Inverse destination interface. |
| `diagnose sys session6 filter negate dport` | Inverse destination port. |
| `diagnose sys session6 filter negate dst` | Inverse destination IP. |
| `diagnose sys session6 filter negate duration` | Inverse duration. |
| `diagnose sys session6 filter negate expire` | Inverse expire. |
| `diagnose sys session6 filter negate ngfw-id` | Inverse security policy ID. |
| `diagnose sys session6 filter negate nport` | Inverse NAT'd source port. |
| `diagnose sys session6 filter negate nsrc` | Inverse NAT'd source IP. |
| `diagnose sys session6 filter negate policy` | Inverse policy ID. |
| `diagnose sys session6 filter negate proto` | Inverse protocol. |
| `diagnose sys session6 filter negate proto-state` | Inverse protocol state. |
| `diagnose sys session6 filter negate session-state1` | Inverse session-state1. |
| `diagnose sys session6 filter negate session-state2` | Inverse session-state2. |
| `diagnose sys session6 filter negate sintf` | Inverse source interface. |
| `diagnose sys session6 filter negate sport` | Inverse source port. |
| `diagnose sys session6 filter negate src` | Inverse source IP. |
| `diagnose sys session6 filter negate vd` | Inverse virtual domain. |
| `diagnose sys session6 filter ngfw-id <xxx>` | Security policy ID. |
| `diagnose sys session6 filter nport <xxxx>` | NAT'd source port. |
| `diagnose sys session6 filter nsrc <xxx:xxx::xxx:xxx>` | NAT'd source IP address. |
| `diagnose sys session6 filter policy <xxx>` | Policy ID. |
| `diagnose sys session6 filter proto <xx>` | Protocol number. |
| `diagnose sys session6 filter proto-state <xx>` | Protocol state. |
| `diagnose sys session6 filter session-state2 <x>` | Session state2. |
| `diagnose sys session6 filter sintf <xxxxx>` | Source interface. |
| `diagnose sys session6 filter sport <xxxx>` | Source port. |
| `diagnose sys session6 filter src <xxx:xxx::xxx:xxx>` | Source IP address. |
| `diagnose sys session6 filter vd <xxx>` | Index of virtual domain. -1 matches all. |
| `diagnose sys session6 filter vd-name <...>` | name of virtual domain. -1 or "any" matches all. |
| `diagnose sys session6 full-stat` | Fully stat session. |
| `diagnose sys session6 help` | IPv6 session help. |
| `diagnose sys session6 help add <name> <protocol> <port>` | Add session help. |
| `diagnose sys session6 help list` | List IPv6 session help. |
| `diagnose sys session6 help stats` | Session help diagnostics. |
| `diagnose sys session6 help stats ftp` | FTP statistics. |
| `diagnose sys session6 help stats pptp` | PPTP statistics. |
| `diagnose sys session6 help stats rtsp` | RTSP statistics. |
| `diagnose sys session6 help stats tftp` | TFTP statistics. |
| `diagnose sys session6 list` | List IPv6 session. |
| `diagnose sys session6 list expectation` | List IPv6 expectation session. |
| `diagnose sys session6 stat` | Stat session. |
| `diagnose sys session6 sync` | List session6 sync. |
| `diagnose sys session6 sync reset` | Reset session6 sync. |
| `diagnose sys shmfile` | shmfile related information. |
| `diagnose sys shmfile dump` | dump. |
| `diagnose sys shmfile dump objid <key-size>` | vdom information. |
| `diagnose sys shmfile dump oid-app <path.name>` | oid-app information. |
| `diagnose sys shmfile dump oid-slab <path.object>` | oid-slab information. |
| `diagnose sys shmfile dump slab-file [file]` | slab file information. |
| `diagnose sys shmfile dump table-count` | table count information. |
| `diagnose sys shmfile dump table-count total <path.name>` | total table count information. |
| `diagnose sys shmfile dump table-count vdom <vdom-name> <path.name>` | vdom table count information. |
| `diagnose sys shmfile dump vdom <vdom-name>` | vdom information. |
| `diagnose sys sip` | SIP diagnostics. |
| `diagnose sys sip debug-mask <mask>` | Mask for SIP kernel trace. |
| `diagnose sys sip dialog` | SIP dialog. |
| `diagnose sys sip dialog clear` | Clear SIP dialogs. |
| `diagnose sys sip dialog list` | List SIP dialogs. |
| `diagnose sys sip mapping` | SIP mapping. |
| `diagnose sys sip mapping list` | List SIP mappings. |
| `diagnose sys sip status` | Display SIP status. |
| `diagnose sys sip-proxy` | SIP proxy diagnostics. |
| `diagnose sys sip-proxy alg` | SIP to ALG passing. |
| `diagnose sys sip-proxy alg bypass` | Pass SIP to ALG but pass it directly through without parsing. |
| `diagnose sys sip-proxy alg parse-only` | Pass SIP to ALG and parse but do not modify. |
| `diagnose sys sip-proxy calls` | SIP calls. |
| `diagnose sys sip-proxy calls clear` | Clear all active SIP calls. |
| `diagnose sys sip-proxy calls idle` | List idle SIP calls. |
| `diagnose sys sip-proxy calls invite` | List SIP invite transactions. |
| `diagnose sys sip-proxy calls list` | List active SIP calls. |
| `diagnose sys sip-proxy config` | Configuration details. |
| `diagnose sys sip-proxy config list` | Display SIP per-policy configurations. |
| `diagnose sys sip-proxy config profiles` | Display SIP VoIP profiles. |
| `diagnose sys sip-proxy debug-console` | Debug consoles. |
| `diagnose sys sip-proxy filter` | Filter for listing meters and calls. |
| `diagnose sys sip-proxy filter clear` | Erase the current filter. |
| `diagnose sys sip-proxy filter dst-addr4 <ipv4-address>` | Destination address range to filter by. |
| `diagnose sys sip-proxy filter dst-addr6 <ipv6-address>` | IPv6 destination address range to filter by. |
| `diagnose sys sip-proxy filter dst-port <port>` | Destination port to filter by. |
| `diagnose sys sip-proxy filter list` | Display the current filter. |
| `diagnose sys sip-proxy filter negate` | Negate the specified filter parameter. |
| `diagnose sys sip-proxy filter negate dst-addr4` | Negate the dst-addr4 filter. |
| `diagnose sys sip-proxy filter negate dst-addr6` | Negate the dst-addr6 filter. |
| `diagnose sys sip-proxy filter negate dst-port` | Negate the dst-port filter. |
| `diagnose sys sip-proxy filter negate policy` | Negate the policy filter. |
| `diagnose sys sip-proxy filter negate policy-type` | Negate the policy-type filter. |
| `diagnose sys sip-proxy filter negate src-addr4` | Negate the src-addr4 filter. |
| `diagnose sys sip-proxy filter negate src-addr6` | Negate the src-addr6 filter. |
| `diagnose sys sip-proxy filter negate src-port` | Negate the src-port filter. |
| `diagnose sys sip-proxy filter negate vd` | Negate the virtual domain filter. |
| `diagnose sys sip-proxy filter negate voip-profile` | Negate the VoIP-profile filter. |
| `diagnose sys sip-proxy filter policy <policy>` | Policy to filter by. |
| `diagnose sys sip-proxy filter policy-type` | Policy-type to filter by. |
| `diagnose sys sip-proxy filter policy-type ipv4` | Filter IPv4 policies. |
| `diagnose sys sip-proxy filter policy-type ipv6` | Filter IPv6 policies. |
| `diagnose sys sip-proxy filter src-addr4 <ipv4-address>` | Source address range to filter by. |
| `diagnose sys sip-proxy filter src-addr6 <ipv6-address>` | IPv6 source address range to filter by. |
| `diagnose sys sip-proxy filter src-port <port>` | Source port to filter by. |
| `diagnose sys sip-proxy filter vd <index>` | Index of virtual domain. -1 matches all. |
| `diagnose sys sip-proxy filter voip-profile <voip-profile>` | VoIP profile to filter by. |
| `diagnose sys sip-proxy log-filter` | SIP ALG debug log filter. |
| `diagnose sys sip-proxy log-filter clear` | Clear the current filter. |
| `diagnose sys sip-proxy log-filter dst-addr4 <ip-address>` | IPv4 destination address range to filter by. |
| `diagnose sys sip-proxy log-filter dst-addr6 <ipv6-address>` | IPv6 destination address range to filter by. |
| `diagnose sys sip-proxy log-filter dst-port <port>` | Destination port to filter by. |
| `diagnose sys sip-proxy log-filter list` | Display the current filter. |
| `diagnose sys sip-proxy log-filter negate` | Negate the specified filter parameter. |
| `diagnose sys sip-proxy log-filter negate dst-addr4` | Negate the dst-addr4 filter. |
| `diagnose sys sip-proxy log-filter negate dst-addr6` | Negate the dst-addr6 filter. |
| `diagnose sys sip-proxy log-filter negate dst-port` | Negate the dst-port filter. |
| `diagnose sys sip-proxy log-filter negate policy` | Negate the policy filter. |
| `diagnose sys sip-proxy log-filter negate policy-type` | Negate the policy-type filter. |
| `diagnose sys sip-proxy log-filter negate src-addr4` | Negate the src-addr4 filter. |
| `diagnose sys sip-proxy log-filter negate src-addr6` | Negate the src-addr6 filter. |
| `diagnose sys sip-proxy log-filter negate src-port` | Negate the src-port filter. |
| `diagnose sys sip-proxy log-filter negate vd` | Negate the virtual domain filter. |
| `diagnose sys sip-proxy log-filter negate voip-profile` | Negate the VoIP-profile filter. |
| `diagnose sys sip-proxy log-filter policy <policy>` | Policy to filter by. |
| `diagnose sys sip-proxy log-filter policy-type` | Policy-type to filter by. |
| `diagnose sys sip-proxy log-filter policy-type ipv4` | Filter IPv4 policies. |
| `diagnose sys sip-proxy log-filter policy-type ipv6` | Filter IPv6 policies. |
| `diagnose sys sip-proxy log-filter src-addr4 <ipv4-address>` | IPv4 source address range to filter by. |
| `diagnose sys sip-proxy log-filter src-addr6 <ipv6-address>` | IPv6 source address range to filter by. |
| `diagnose sys sip-proxy log-filter src-port <port>` | Source port to filter by. |
| `diagnose sys sip-proxy log-filter vd <index>` | Index of virtual domain. -1 matches all. |
| `diagnose sys sip-proxy log-filter voip-profile <voip-profile>` | VoIP profile to filter by. |
| `diagnose sys sip-proxy meters` | Diagnostics for SIP rate limiting meters. |
| `diagnose sys sip-proxy meters list` | List active SIP rate limiting meters. |
| `diagnose sys sip-proxy redirect` | Redirects |
| `diagnose sys sip-proxy redirect list` | List SIP redirects. |
| `diagnose sys sip-proxy restart` | Restart SIP and SCCP. |
| `diagnose sys sip-proxy scheduler-times` | Scheduler times. |
| `diagnose sys sip-proxy scheduler-times display` | Display scheduler times. |
| `diagnose sys sip-proxy scheduler-times start` | Start measuring scheduler times. |
| `diagnose sys sip-proxy scheduler-times stop` | Stop measuring scheduler times. |
| `diagnose sys sip-proxy session` | SIP sessions. |
| `diagnose sys sip-proxy session list` | List SIP sessions. |
| `diagnose sys sip-proxy ssl` | SSL hardware support. |
| `diagnose sys sip-proxy ssl hardware` | Enable SSL hardware support (default) (will restart voip). |
| `diagnose sys sip-proxy ssl software` | Disable SSL hardware support (will restart voip). |
| `diagnose sys sip-proxy stats` | SIP proxy statistics. |
| `diagnose sys sip-proxy stats call` | SIP proxy call statistics summary. |
| `diagnose sys sip-proxy stats clear` | Clear SIP proxy activity statistics. |
| `diagnose sys sip-proxy stats ha` | SIP proxy HA statistics summary. |
| `diagnose sys sip-proxy stats list` | SIP proxy activity statistics. |
| `diagnose sys sip-proxy stats mem` | Memory usage. |
| `diagnose sys sip-proxy stats mem full` | Memory usage details. |
| `diagnose sys sip-proxy stats mem summary` | Memory usage summary. |
| `diagnose sys sip-proxy stats proto` | SIP proxy general protocol statistics summary. |
| `diagnose sys sip-proxy stats ssl-auth` | SIP proxy SSL authentication statistics. |
| `diagnose sys sip-proxy stats udp` | SIP proxy UDP statistics summary. |
| `diagnose sys sip-proxy valgrind` | Valgrind analysis. |
| `diagnose sys sip-proxy valgrind disable` | Force daemon to restart. |
| `diagnose sys sip-proxy valgrind enable` | Force daemon to restart. |
| `diagnose sys sip-proxy valgrind log` | Valgrind logs. |
| `diagnose sys sip-proxy valgrind log clear` | Clear logs. |
| `diagnose sys sip-proxy valgrind log show` | Show logs. |
| `diagnose sys sip-proxy valgrind memcheck` | Force daemon to restart. |
| `diagnose sys sip-proxy valgrind memcheck_less` | Force daemon to restart. |
| `diagnose sys sip-proxy valgrind status` | Show valgrind status. |
| `diagnose sys sip-proxy vdom` | Diagnostics for VDOM in VoIP Daemon. |
| `diagnose sys sip-proxy vdom list` | List active VDOMs in VoIP daemon. |
| `diagnose sys sip-proxy vip` | VIPs |
| `diagnose sys sip-proxy vip real-server` | Real server VIP list. |
| `diagnose sys smc-ntp` | SMC NTP daemon command. |
| `diagnose sys smc-ntp status` | List SMC NTP setting. |
| `diagnose sys speedtest-server` | speed test server. |
| `diagnose sys speedtest-server clients` | Speed test clients. |
| `diagnose sys speedtest-server clients flush` | Flush pending speed test clients. |
| `diagnose sys speedtest-server clients list` | List pending speed test clients. |
| `diagnose sys speedtest-server controller` | Speed test controller |
| `diagnose sys speedtest-server controller add <interface>` | Add a controller |
| `diagnose sys speedtest-server controller del <interface>` | Delete a controller |
| `diagnose sys speedtest-server controller list <name>` | List controllers. |
| `diagnose sys speedtest-server log` | Speed test result log. |
| `diagnose sys speedtest-server log del-file` | Delete log file. |
| `diagnose sys speedtest-server log list` | List result log cache. |
| `diagnose sys speedtest-server log load-disk` | Load log file to memory. |
| `diagnose sys speedtest-server log save-disk` | Save result logs to file. |
| `diagnose sys speedtest-server speedtest-dbg` | Toggle speed test debug output |
| `diagnose sys stp` | STP diagnostics. |
| `diagnose sys stp bridge` | Display STP details for one or more bridges. |
| `diagnose sys stp bridge details` | Display STP details for a bridge. |
| `diagnose sys stp bridge info` | Display STP details for a bridge. |
| `diagnose sys stp bridge summary` | Display STP summary for a bridge. |
| `diagnose sys stp config` | Display STP configuration. |
| `diagnose sys stp debug` | Debug log. |
| `diagnose sys stp debug filter` | Show the filter for this console. |
| `diagnose sys stp debug filter bridge` | Bridge name to match. |
| `diagnose sys stp debug filter clear` | Clear the filter. |
| `diagnose sys stp debug filter list` | Show STP debug filter. |
| `diagnose sys stp debug filter port` | Port name to match. |
| `diagnose sys stp debug start` | Start logging STP debug on this console. |
| `diagnose sys stp debug stop` | Stop logging STP debug on this console. |
| `diagnose sys stp restart` | Restart the STP process |
| `diagnose sys stp stats` | Display statistics for all STP processes. |
| `diagnose sys stp stats config` | Display statistics for the STP configuration handling process. |
| `diagnose sys stp stats crash` | Display statistics for the STP crash log generating process. |
| `diagnose sys stp stats debug` | Display statistics for the STP debug log process. |
| `diagnose sys stp stats manager` | Display statistics for the STP manager process. |
| `diagnose sys stp stats rxtx` | Display statistics for the STP reception&transmission process. |
| `diagnose sys swnet` | sw device |
| `diagnose sys swnet list <name>` | list sw device |
| `diagnose sys tcp-auth-options` | TCP auth options info. |
| `diagnose sys tcp-option` | Enable/disable TCP option. |
| `diagnose sys tcp-option dump` | Show TCP option status |
| `diagnose sys tcp-option sack` | Enable/disable sack. |
| `diagnose sys tcp-option sack disable` | disable |
| `diagnose sys tcp-option sack enable` | enable |
| `diagnose sys tcp-option timestamps` | Enable/disable timestamps. |
| `diagnose sys tcp-option timestamps disable` | disable |
| `diagnose sys tcp-option timestamps enable` | enable |
| `diagnose sys tcp-option window-scale` | Enable/disable window scale. |
| `diagnose sys tcp-option window-scale disable` | disable |
| `diagnose sys tcp-option window-scale enable` | enable |
| `diagnose sys tcpsock` | TCP sock info. |
| `diagnose sys tcpsock6` | TCP sock6 info. |
| `diagnose sys top <value> <Integer> <value>` | Show top processes information. |
| `diagnose sys top-all <value> <Integer> <value>` | Show top threads information. |
| `diagnose sys top-fd [process-count]` | Display processes with the most active file descriptors (default 5 processes). |
| `diagnose sys top-fd detail [process-count] [fd-count]` | Display per-process active fd info along with details (default 5 processes, 50 fds). |
| `diagnose sys top-mem [process-count]` | Display processes with the most used memory (default 5 processes). |
| `diagnose sys top-mem detail [process-count]` | Display per-process memory info along with details (default 5 processes). |
| `diagnose sys top-sockmem [process-count]` | Display processes with the most used socket memory (default 5 processes). |
| `diagnose sys traffic` | Traffic information |
| `diagnose sys traffic app-stats` | Traffic application statistics. |
| `diagnose sys traffic app-stats add <app_id>` | Add traffic application statistics entry. |
| `diagnose sys traffic app-stats hash-stats` | Traffic application hash statistics. |
| `diagnose sys traffic app-stats list <app_id>` | List traffic application statistics entry. |
| `diagnose sys traffic statistics` | Traffic statistics |
| `diagnose sys traffic statistics clear` | Clear traffic stats. |
| `diagnose sys traffic statistics show` | Show traffic stats. |
| `diagnose sys traffic-priority` | Traffic Priority (DSCP/TOS). |
| `diagnose sys traffic-priority list` | List traffic priority settings. |
| `diagnose sys udp-reserved-port` | Reserved UDP ports. |
| `diagnose sys udp-reserved-port test <port> [vdom]` | Test if port has been reserved. |
| `diagnose sys udpsock` | UDP sock info. |
| `diagnose sys udpsock6` | UDP sock6 info. |
| `diagnose sys upgrade-report` | Upgrade reports. |
| `diagnose sys upgrade-report current` | Display the stats currently. |
| `diagnose sys upgrade-report generate` | Generate upgrade report and replace the one on disk. |
| `diagnose sys upgrade-report on-disk` | Display the stats saved on disk. |
| `diagnose sys uuid` | UUID debug. |
| `diagnose sys uuid allow-manual-set` | Allow to set UUID manually. |
| `diagnose sys uuid allow-manual-set disable` | Disable. |
| `diagnose sys uuid allow-manual-set enable` | Enable. |
| `diagnose sys uuid generate` | Generate a UUID. |
| `diagnose sys var-zone` | var-zone information. |
| `diagnose sys var-zone show` | Show var-zone data. |
| `diagnose sys vd` | Virtual domain management. |
| `diagnose sys vd add <vdname>` | Add a Virtual System. |
| `diagnose sys vd delete <vdname>` | Delete a Virtual System. |
| `diagnose sys vd list` | List Virtual Domains. |
| `diagnose sys vd set <vdname>` | Set current VDOM. |
| `diagnose sys vd stats` | Show VDOM statistics. |
| `diagnose sys vdom-property` | VDOM property information. |
| `diagnose sys vlan` | vlan |
| `diagnose sys vlan list` | List VLAN. |
| `diagnose sys vxlan` | VXLAN diagnostics. |
| `diagnose sys vxlan device` | VXLAN device. |
| `diagnose sys vxlan device list` | Display VXLAN devices. |
| `diagnose sys vxlan fdb` | VXLAN forwarding DB. |
| `diagnose sys vxlan fdb list <string>` | Display VXLAN forwarding DB. |
| `diagnose sys vxlan fdb stat <string>` | Display VXLAN forwarding DB statistics. |
| `diagnose sys waninfo` | Get WAN Information through FortiGuard. |
| `diagnose sys waninfo ipify <ddd.ddd.ddd.ddd> or <interface name> <vdom>` | Get public IP through https://api.ipify.org. |
| `diagnose sys wccp` | wccp |
| `diagnose sys wccp delete <xxx>` | Delete one wccp service. |
| `diagnose sys wccp flush` | Flush wccp services. |
| `diagnose sys wccp list` | List wccp services. |
| `diagnose sys wireless` | wireless |
| `diagnose sys wireless apdd <-c\|-h> <value1> <value2> <value3>` | ap daemon debug, such as ap scan |
| `diagnose sys wireless iwconfig <name> <cmd> <value1> <value2> <value3>` | iwconfig |
| `diagnose sys wireless iwpriv <name> <cmd> <value1> <value2> <value3>` | iwpriv |
| `diagnose sys wireless listchan` | list channels |
| `diagnose sys wireless stats <name>` | stats |

## diagnose test

| Syntax | Description |
|---|---|
| `diagnose test analytics-pdf-report list` | List the PDF report requested. |
| `diagnose test analytics-pdf-report max` | Maximum number of PDF reports to cache in this FortiGate (<1> - <100>, default = 10). |
| `diagnose test analytics-pdf-report request` | Send the checksum of file to download. |
| `diagnose test analytics-pdf-report status` | Send the checksum of file to query status. |
| `diagnose test analytics-report checksum` | Checksum of file to query. |
| `diagnose test application acd <Integer>` | Aggregate Controller. |
| `diagnose test application acsd <Integer>` | Ali Cloud Service daemon. |
| `diagnose test application autod <Integer>` | Automation daemon. |
| `diagnose test application awsd <Integer>` | Amazon Web Services (AWS) daemon. |
| `diagnose test application azd <Integer>` | Microsoft Azure daemon. |
| `diagnose test application bfd <Integer>` | BFD daemon. |
| `diagnose test application cbl <Integer>` | certificate blocklist build daemon. |
| `diagnose test application cloudapid <Integer>` | Cloud service communication daemon. |
| `diagnose test application cmdbsvr <Integer>` | cmdb server |
| `diagnose test application csfd <Integer>` | Security Fabric daemon. |
| `diagnose test application cwmpd <Integer>` | CWMP/TR-069 daemon. |
| `diagnose test application ddnscd <Integer>` | DDNS client daemon. |
| `diagnose test application dhcp6c <Integer>` | DHCP6 client daemon. |
| `diagnose test application dhcp6r <Integer>` | DHCP6 relay daemon. |
| `diagnose test application dhcprelay <Integer>` | DHCP relay daemon. |
| `diagnose test application dlpfingerprint <Integer>` | DLP fingerprint daemon. |
| `diagnose test application dnsproxy <Integer>` | DNS proxy. |
| `diagnose test application dsd <Integer>` | DLP Statistics daemon. |
| `diagnose test application eap_supp <Integer>` | EAP Supplicant daemon. |
| `diagnose test application evpn <Integer>` | EVPN daemon. |
| `diagnose test application fas <Integer>` | FortiToken Cloud daemon. |
| `diagnose test application fcnacd <Integer>` | FortiClient NAC daemon. |
| `diagnose test application fds_notify <Integer>` | Update Notification daemon. |
| `diagnose test application fgtlogd <Integer>` | Fgtlog daemon. |
| `diagnose test application fnbamd <Integer>` | FortiGate non-blocking auth daemon. |
| `diagnose test application forticldd <Integer>` | FortiCloud daemon. |
| `diagnose test application forticron <Integer>` | Forticron daemon. |
| `diagnose test application fortimq <Integer>` | fortimq daemon. |
| `diagnose test application fsd <Integer>` | FortiExplorer daemon. |
| `diagnose test application fsvrd <Integer>` | FortiService daemon. |
| `diagnose test application harelay <Integer>` | HA relay daemon. |
| `diagnose test application hasync <Integer>` | HA sync daemon. |
| `diagnose test application hatalk <Integer>` | HA talk daemon. |
| `diagnose test application ibmd <Integer>` | IBM Cloud Infrastructure daemon. |
| `diagnose test application imap <Integer>` | IMAP proxy. |
| `diagnose test application init <Integer>` | init process. |
| `diagnose test application iotd <Integer>` | IoT device info daemon. |
| `diagnose test application ipamd <Integer>` | IP Address Management daemon. |
| `diagnose test application ipamsd <Integer>` | IPAM server daemon. |
| `diagnose test application ipmc_sensord <Integer>` | Ipmc sensor daemon. |
| `diagnose test application ipsengine <Integer>` | IPS sensor. |
| `diagnose test application ipsufd <Integer>` | IPS urlfilter daemon. |
| `diagnose test application kmipd <Integer>` | KMIP daemon. |
| `diagnose test application kubed <Integer>` | Kubernetes daemon. |
| `diagnose test application l2tpcd <Integer>` | L2TP client daemon. |
| `diagnose test application lnkmtd <Integer>` | Link monitor daemon. |
| `diagnose test application locallogd <Integer>` | Locallogd daemon. |
| `diagnose test application lted` | USB LTE daemon. |
| `diagnose test application miglogd <Integer>` | Miglog logging daemon. |
| `diagnose test application mqttd <Integer>` | MQ Telemetry Transport daemon. |
| `diagnose test application mrd <Integer>` | Mobile router daemon. |
| `diagnose test application netxd <Integer>` | VMWare NetX service manager daemon. |
| `diagnose test application nntp <Integer>` | NNTP proxy. |
| `diagnose test application ocid <Integer>` | Oracle Cloud Infrastructure. |
| `diagnose test application openstackd <Integer>` | OpenStack SDN connector daemon. |
| `diagnose test application ovrd <Integer>` | Override daemon. |
| `diagnose test application pcpd <Integer>` | PCP server daemon. |
| `diagnose test application pptpcd <Integer>` | Type PPTP client.                                       string |
| `diagnose test application quarantined <Integer>` | Quarantine daemon. |
| `diagnose test application radius-das <Integer>` | Radius-das daemon. |
| `diagnose test application radiusd <Integer>` | RADIUS daemon. |
| `diagnose test application radvd <Integer>` | radvd daemon. |
| `diagnose test application reportd <Integer>` | Report daemon. |
| `diagnose test application rpki <Integer>` | RPKI daemon. |
| `diagnose test application sdnd <Integer>` | SDN connector daemon for handling "VMWare", "ACI-Direct", "AliCloud", "Nutanix", and "SAP" types. |
| `diagnose test application sepmd <Integer>` | Symantec Endpoint Protection Manager daemon. |
| `diagnose test application sessionsync <Integer>` | Session sync daemon. |
| `diagnose test application sflowd <Integer>` | sFlow daemon. |
| `diagnose test application smtp <Integer>` | Type SMTP proxy.                                       string |
| `diagnose test application snmpd <Integer>` | SNMP daemon. |
| `diagnose test application syslogd <Integer>` | Syslog daemon. |
| `diagnose test application updated <Integer>` | Update daemon. |
| `diagnose test application uploadd <Integer>` | Upload daemon. |
| `diagnose test application urlfilter <Integer>` | URL filter daemon. |
| `diagnose test application vned <Integer>` | Virtual network enabler daemon. |
| `diagnose test application waagent <Integer>` | waagent daemon. |
| `diagnose test application wad <Integer>` | WAD related processes. |
| `diagnose test application wccpd <Integer>` | WCCP daemon. |
| `diagnose test application wf_monitor <Integer>` | WF monitor. |
| `diagnose test application wiredapd <Integer>` | Wiredapd daemon. |
| `diagnose test application zebos_launcher <Integer>` | ZEBOS Launcher daemon. |
| `diagnose test authserver cert` | Test certificate authentication. |
| `diagnose test authserver ext-idp` | Test external identity provider. |
| `diagnose test authserver ldap` | Test LDAP server. |
| `diagnose test authserver ldap-digest` | Test LDAP HA1 password query. |
| `diagnose test authserver ldap-direct` | Test LDAP server directly. |
| `diagnose test authserver ldap-search` | Search LDAP server. |
| `diagnose test authserver local` | Test local user. |
| `diagnose test authserver pop3` | Test POP3 server. |
| `diagnose test authserver private-key-usage` | Test different private key usages. |
| `diagnose test authserver radius` | Test RADIUS server. |
| `diagnose test authserver radius-direct` | Test RADIUS server directly. |
| `diagnose test authserver tacacs+ <server_name> <username> <password>` | test TACACS+ server. |
| `diagnose test authserver tacacs+-direct` | Test TACACS+ server directly. |
| `diagnose test authserver user` | Test user with group/user ID/name(s). |
| `diagnose test guest add` | Add a guest user. |
| `diagnose test guest del` | Delete guest users. |
| `diagnose test guest list` | List guest users. |
| `diagnose test scim del-db` | Delete scim db and restart scimd daemon. |
| `diagnose test scim get-db-size` | Show scim db file size limit and db file sizes. |
| `diagnose test scim get-group` | Get one group by client name and group name. |
| `diagnose test scim get-membership` | Get membership by client name and user name. |
| `diagnose test scim get-user` | Get one user by client name and user name. |
| `diagnose test scim list-clients` | List all clients in one vdom. |
| `diagnose test scim list-groups` | List all groups name belongs to client. |
| `diagnose test scim list-users` | List all users name belongs to client. |
| `diagnose test security mount-invalid-flag` | Test mounting with invalid flags. |
| `diagnose test security status` | Check system security enforcement status. |
| `diagnose test update info` | Display debug info. |
| `diagnose test update tzdb` | Test TZDB. |
| `diagnose test wifi open` | Open Setup WIFI. |

## diagnose tpm

| Syntax | Description |
|---|---|
| `diagnose tpm generate-random-number` | Generate a 4-byte random number |
| `diagnose tpm get-property` | Get TPM properties. |
| `diagnose tpm get-var-property` | Get TPM var properties. |
| `diagnose tpm read-clock` | Read TPM internal clock. |
| `diagnose tpm selftest` | Perform self tests. |
| `diagnose tpm SHA-1 <Byte Sequence>` | HASH a sequence of num with SHA-1 algo |
| `diagnose tpm SHA-256 <Byte Sequence>` | HASH a sequence of num with SHA-256 algo |
| `diagnose tpm shutdown-prepare` | Prepare for TPM power cycle. |
| `diagnose tpm tpm2-tools` | Run tpm2-tools |

## diagnose traffictest

| Syntax | Description |
|---|---|
| `diagnose traffictest client-intf <string>` | Client interface. |
| `diagnose traffictest proto` | 0 for TCP or 1 for UDP (default = 0). |
| `diagnose traffictest proto 0` | TCP |
| `diagnose traffictest proto 1` | UDP |
| `diagnose traffictest run [-h/arg] [arg] [arg] [arg] [arg] [arg] [arg] [arg] [arg] [arg] [arg]` | Start traffic. |
| `diagnose traffictest server-intf <string>` | Server interface. |
| `diagnose traffictest show` | Traffic settings show |

## diagnose user

| Syntax | Description |
|---|---|
| `diagnose user banned-ip` | Banned IP addresses. |
| `diagnose user banned-ip add` | Add banned IP address. |
| `diagnose user banned-ip add src4 <src-ipv4> <expiry> <ban-source> <creation-timestamp>` | IPv4 source ban. |
| `diagnose user banned-ip add src6 <src-ipv6> <expiry> <ban-source> <creation-timestamp>` | IPv6 source ban. |
| `diagnose user banned-ip clear` | Clear all banned IP addresses. |
| `diagnose user banned-ip delete` | Delete banned IP address. |
| `diagnose user banned-ip delete src4 <src-ipv4>` | IPv4 source ban. |
| `diagnose user banned-ip delete src6 <src-ipv6>` | IPv6 source ban. |
| `diagnose user banned-ip list` | List banned IPs. |
| `diagnose user banned-ip list all` | List all bans. |
| `diagnose user banned-ip list src4` | IPv4 source ban. |
| `diagnose user banned-ip list src6` | IPv6 source ban. |
| `diagnose user banned-ip stat` | stat |
| `diagnose user banned-ip stress-test <ipv4> <expiry> <ban-counts> <ban-source>` | IPv4 stress test for SRC bans. |
| `diagnose user device` | User devices. |
| `diagnose user device clear` | Clear discovered hosts. |
| `diagnose user device clear vd <name>` | Clear discovered hosts in a specific virtual domain. |
| `diagnose user device del <mac>` | Remove a specific host. |
| `diagnose user device get <mac>` | Display a specific host. |
| `diagnose user device list <name>` | Display discovered devices. |
| `diagnose user device list details` | Display details of the discovered devices. |
| `diagnose user device list details vd <name>` | Display the details of the discovered devices in a specific virtual domain. |
| `diagnose user device list summary` | Display a summary of the discovered devices. |
| `diagnose user device list summary vd <name>` | Display a summary of the discovered devices in a specific virtual domain. |
| `diagnose user device list vd` | Display discovered devices in a specific virtual domain. |
| `diagnose user device stats` | User device stats. |

## diagnose user-device-store

| Syntax | Description |
|---|---|
| `diagnose user-device-store device` | Device sessions info. |
| `diagnose user-device-store device disk` | On disk session info. |
| `diagnose user-device-store device disk clear` | Clear all records. |
| `diagnose user-device-store device disk list` | List all records. |
| `diagnose user-device-store device disk query` | Query by SQL WHERE clause. |
| `diagnose user-device-store device fortifone` | Add/Delete FortiFone information. |
| `diagnose user-device-store device fortifone add` | Test add FortiFone device by <mac> <ip> <extension> <name>. |
| `diagnose user-device-store device fortifone delete` | Test deleting a FortiFone device by <mac> <ip>. |
| `diagnose user-device-store device fortifone list` | List FortiFone devices. |
| `diagnose user-device-store device memory` | In memory sessions info. |
| `diagnose user-device-store device memory list` | List all records. |
| `diagnose user-device-store device memory mac-host validate` | validate validate mac host with <vdom> <mac> <generation> [flags]. |
| `diagnose user-device-store device memory mac-host add` | Add by <vdom> <mac> <ip> <interface-name>. |
| `diagnose user-device-store device memory multi-src-info` | List device multi-src info by MAC and IP. |
| `diagnose user-device-store device memory ot-purdue-set` | OT purdue level set. |
| `diagnose user-device-store device memory query` | Query by <type> <op> <value1\|value2\|... |
| `diagnose user-device-store device memory uid` | In memory devices info with UID present. |
| `diagnose user-device-store device memory uid add` | Test add UID devices by <count>. |
| `diagnose user-device-store device memory uid add-dev` | Test add UID device by <vfid> <uid> <mac> <ip> <username> <domain>. |
| `diagnose user-device-store device memory uid delete` | Test delete UID device by <uid> <mac> <ip>. |
| `diagnose user-device-store device memory uid update` | Test update UID device by <uid> <tags-value-delimited-by-;>. |
| `diagnose user-device-store device-stats-query` | Device stats. |
| `diagnose user-device-store device-stats-query filters-or` | Query by <stats-type> <start-time> <end-time> <type1;op1;values1-delimited-by-\|;type2;op2;values2- delimited-by-\|...> |
| `diagnose user-device-store disk` | Disk diagnostics. |
| `diagnose user-device-store disk clear` | Clear all disk databases. |
| `diagnose user-device-store email-stats` | Email stats. |
| `diagnose user-device-store email-stats list` | List all records. |
| `diagnose user-device-store email-stats query` | Query by <type> <op> <value1\|value2\|... |
| `diagnose user-device-store fsw-device-stats-query filters-or` | filters-or Query by <stats-type> <start-time> <end-time> <type1;op1;values1-delimited-by-\|;type2;op2;values2- delimited-by-\|...> |
| `diagnose user-device-store ftcl-device-stats-query filters-or` | filters-or Query by <stats-type> <start-time> <end-time> <type1;op1;values1-delimited-by-\|;type2;op2;values2- delimited-by-\|...> |
| `diagnose user-device-store iot-ot-vuln` | IoT/OT Vulnerabilities. |
| `diagnose user-device-store iot-ot-vuln list` | List all records. |
| `diagnose user-device-store iot-ot-vuln query` | Query by <type> <op> <value1\|value2\|... |
| `diagnose user-device-store unified` | Unified queries info. |
| `diagnose user-device-store unified clear` | Delete all unified queries. |
| `diagnose user-device-store unified debug` | Enable/Disable debug logs for unified queries. |
| `diagnose user-device-store unified debug disable` | Disable debug logs for unified queries. |
| `diagnose user-device-store unified debug enable` | Enable debug logs for unified queries. |
| `diagnose user-device-store unified delete` | Delete unified query by <query-id>. |
| `diagnose user-device-store unified device-memory-query filters-or` | filters-or Query by <iteration-count> <type1;op1;values1-delimited-by-\|;type2;op2;values2-delimited-by-\|...> |
| `diagnose user-device-store unified device-query` | Get Device records along with associated User records from memory and disk. |
| `diagnose user-device-store unified dump` | Dump unified query stats by <query-id>. |
| `diagnose user-device-store unified list` | List unified queries. |
| `diagnose user-device-store unified re-query` | Retrieve Query by <query-id> <iteration-start> <iteration-count> |
| `diagnose user-device-store unified stats` | Get Stats for unified queries. |
| `diagnose user-device-store unified user-memory-query filters-or` | filters-or Query by <iteration-count> <type1;op1;values1-delimited-by-\|;type2;op2;values2-delimited-by-\|...> |
| `diagnose user-device-store unified user-query` | Get User records along with associated Device records from memory and disk. |
| `diagnose user-device-store unified user-query filters-and` | Query by <iteration-count> <start-time> <end-time> <type1;op1;values1-delimited-by-\|;type2;op2;values2- delimited-by-\|...> |
| `diagnose user-device-store unified user-query filters-or` | Query by <iteration-count> <start-time> <end-time> <type1;op1;values1-delimited-by-\|;type2;op2;values2- delimited-by-\|...> |
| `diagnose user-device-store user` | User sessions info. |
| `diagnose user-device-store user disk` | On disk session info. |
| `diagnose user-device-store user disk clear` | Clear all records. |
| `diagnose user-device-store user disk list` | List all records. |
| `diagnose user-device-store user disk query` | Query by SQL WHERE clause. |
| `diagnose user-device-store user memory` | In memory sessions info. |
| `diagnose user-device-store user memory list` | List all records. |
| `diagnose user-device-store user memory query` | Query by <type> <op> <value1\|value2\|...>. |
| `diagnose user-device-store user-count` | User count info. |
| `diagnose user-device-store user-count list` | List all group user count records. |
| `diagnose user-device-store user-count query` | Query by groupname <value>. |
| `diagnose user-device-store user-stats` | User stats. |
| `diagnose user-device-store user-stats query` | Query by <yyyy-mm-dd> <time-range days> |

## diagnose vendor-mac

| Syntax | Description |
|---|---|
| `diagnose vendor-mac id <id>` | Vendor MAC ID. |
| `diagnose vendor-mac id-summary <id>` | Vendor MAC ID summary. |
| `diagnose vendor-mac info <xx:xx:xx:xx:xx:xx>` | MAC Address information. |
| `diagnose vendor-mac match <xx:xx:xx:xx:xx:xx> <mask>` | Find Vendor MAC for a specific MAC address and mask. |

## diagnose vmware

| Syntax | Description |
|---|---|
| `diagnose vmware ovfenv` | Display OVF environment information. |

## diagnose voice-controller

| Syntax | Description |
|---|---|
| `diagnose voice-controller sound-file` | Voice-controller sound file. |
| `diagnose voice-controller sound-file status-check <voice-id> <object-name> <language>` | Voice-controller sound file status check. |
| `diagnose voice-controller tunnel-status <voice>` | Voice-controller tunnel status. |

## diagnose vpn

| Syntax | Description |
|---|---|
| `diagnose vpn ike admin` | IKE admin statistics. |
| `diagnose vpn ike config` | IKE configuration. |
| `diagnose vpn ike config list` | List IKE configuration. |
| `diagnose vpn ike config list summary` | List IKE configuration summary. |
| `diagnose vpn ike counts` | IKE object counts. |
| `diagnose vpn ike crash` | IKE crash statistics. |
| `diagnose vpn ike crypto` | IKE crypto diagnostics. |
| `diagnose vpn ike crypto stats` | IKE crypto statistics. |
| `diagnose vpn ike errors` | IKE statistics. |
| `diagnose vpn ike fragmentation-override <flags>` | Override IKE fragmentation. |
| `diagnose vpn ike gateway` | IKE gateways. |
| `diagnose vpn ike gateway clear` | Clear IKE gateways. |
| `diagnose vpn ike gateway clear name <name>` | Clear gateway by name. |
| `diagnose vpn ike gateway filter` | IKE filter. |
| `diagnose vpn ike gateway filter clear` | Erase the current filter. |
| `diagnose vpn ike gateway filter dst-port <port>` | Destination port range to filter by. |
| `diagnose vpn ike gateway filter ifindex <index>` | Index of the interface that IKE connection is negotiated over. |
| `diagnose vpn ike gateway filter loc-addr4 <ipv4-address>` | IPv4 local gateway address range to filter by. |
| `diagnose vpn ike gateway filter loc-addr6 <ipv6-address> <ipv4-address>` | IPv6 local gateway address range to filter by. |
| `diagnose vpn ike gateway filter name <name>` | Phase1 name to filter by. |
| `diagnose vpn ike gateway filter negate` | Negate existing setting of the specified filter parameter. |
| `diagnose vpn ike gateway filter negate dst-port` | Negate destination port. |
| `diagnose vpn ike gateway filter negate ifindex` | Negate interface index. |
| `diagnose vpn ike gateway filter negate loc-addr4` | Negate IPv4 local gateway address. |
| `diagnose vpn ike gateway filter negate loc-addr6` | Negate IPv6 local gateway address. |
| `diagnose vpn ike gateway filter negate name` | Negate name. |
| `diagnose vpn ike gateway filter negate rem-addr4` | Negate IPv4 remote gateway address. |
| `diagnose vpn ike gateway filter negate rem-addr6` | Negate IPv6 remote gateway address. |
| `diagnose vpn ike gateway filter negate vd` | Negate virtual domain. |
| `diagnose vpn ike gateway filter rem-addr4 <ipv4-address>` | IPv4 remote gateway address range to filter by. |
| `diagnose vpn ike gateway filter rem-addr6 <ipv6-address>` | IPv6 remote gateway address range to filter by. |
| `diagnose vpn ike gateway filter vd <index>` | Index of virtual domain. -1 matches all. |
| `diagnose vpn ike gateway flush` | Synonym for clear. |
| `diagnose vpn ike gateway list` | list |
| `diagnose vpn ike gateway list name <name>` | List gateway by name. |
| `diagnose vpn ike ikev2-cookie-enforce <enforce>` | Set IKEv2 SA_INIT cookie enforcement. |
| `diagnose vpn ike log` | IKE debug log. |
| `diagnose vpn ike log filter` | IKE debug log filter. |
| `diagnose vpn ike log filter clear` | Erase the current filter. |
| `diagnose vpn ike log filter dst-port <port>` | Destination port range to filter by. |
| `diagnose vpn ike log filter ifindex <index>` | Index of the interface that IKE connection is negotiated over. |
| `diagnose vpn ike log filter list` | Display the current filter. |
| `diagnose vpn ike log filter loc-addr4 <ipv4-address>` | IPv4 local gateway address range to filter by. |
| `diagnose vpn ike log filter loc-addr6 <ipv6-address> <ipv4-address>` | IPv6 local gateway address range to filter by. |
| `diagnose vpn ike log filter mloc-addr4 <ipv4-address>` | Multiple IPv4 local gateway address to filter by. |
| `diagnose vpn ike log filter mloc-addr6 <ipv6-address>` | Multiple IPv6 local gateway address to filter by. |
| `diagnose vpn ike log filter mrem-addr6 <ipv6-address>` | Multiple IPv6 remote gateway addresses to filter by. |
| `diagnose vpn ike log filter name <name>` | Phase1 name to filter by. |
| `diagnose vpn ike log filter negate` | Negate existing setting of the specified filter parameter. |
| `diagnose vpn ike log filter negate dst-port` | Negate destination port. |
| `diagnose vpn ike log filter negate ifindex` | Negate interface index. |
| `diagnose vpn ike log filter negate loc-addr4` | Negate IPv4 local gateway address. |
| `diagnose vpn ike log filter negate loc-addr6` | Negate IPv6 local gateway address. |
| `diagnose vpn ike log filter negate mloc-addr4` | Negate multiple IPv4 local gateway addresses. |
| `diagnose vpn ike log filter negate mloc-addr6` | Negate multiple IPv6 local gateway addresses. |
| `diagnose vpn ike log filter negate mrem-addr4` | Negate multiple IPv4 remote gateway addresses. |
| `diagnose vpn ike log filter negate mrem-addr6` | Negate multiple IPv6 remote gateway address. |
| `diagnose vpn ike log filter negate name` | Negate name. |
| `diagnose vpn ike log filter negate rem-addr4` | Negate IPv4 remote gateway address address. |
| `diagnose vpn ike log filter negate rem-addr6` | Negate IPv6 remote gateway address. |
| `diagnose vpn ike log filter negate vd` | Negate virtual domain. |
| `diagnose vpn ike log filter rem-addr4 <ipv4-address>` | IPv4 remote gateway address range to filter by. |
| `diagnose vpn ike log filter rem-addr6 <ipv6-address>` | IPv6 remote gateway address range to filter by. |
| `diagnose vpn ike log filter vd <index>` | Index of virtual domain. -1 matches all. |
| `diagnose vpn ike log function-name` | Enable/disable display function name. |
| `diagnose vpn ike log function-name disable` | Disable display of function name. |
| `diagnose vpn ike log function-name enable` | Enable display of function name. |
| `diagnose vpn ike log terminal` | IKE debug log terminal statistics. |
| `diagnose vpn ike log terminal clear` | Clear IKE debug log terminals. |
| `diagnose vpn ike log terminal reset` | Reset IKE debug log terminals. |
| `diagnose vpn ike log terminal stats` | Show IKE debug log terminal statistics. |
| `diagnose vpn ike manager` | IKE manager statistics. |
| `diagnose vpn ike qkd <QKD-name>` | IKE QKD statistics. |
| `diagnose vpn ike restart` | Restart IKE. |
| `diagnose vpn ike routes` | IKE routes. |
| `diagnose vpn ike routes list` | List IKE routes. |
| `diagnose vpn ike secrets` | IKE secrets statistics. |
| `diagnose vpn ike session` | IKE session statistics. |
| `diagnose vpn ike stats` | IKE statistics. |
| `diagnose vpn ike status` | IKE status. |
| `diagnose vpn ike status detailed` | Detailed status. |
| `diagnose vpn ike status summary` | Status summary. |
| `diagnose vpn ike tcp-stats` | IKE TCP statistics. |
| `diagnose vpn ike valgrind` | Valgrind analysis. |
| `diagnose vpn ike valgrind disable` | Force daemon to restart. |
| `diagnose vpn ike valgrind enable` | Force daemon to restart. |
| `diagnose vpn ike valgrind log` | Valgrind logs. |
| `diagnose vpn ike valgrind log clear` | Clear logs. |
| `diagnose vpn ike valgrind log show` | Show logs. |
| `diagnose vpn ike valgrind memcheck` | Force daemon to restart. |
| `diagnose vpn ike valgrind memcheck_less` | Force daemon to restart. |
| `diagnose vpn ike valgrind status` | Show valgrind status. |
| `diagnose vpn ike ztna` | IKE ZTNA status. |
| `diagnose vpn ike ztna scim` | List IKE cached ZTNA SCIM clients. |
| `diagnose vpn ike ztna tunnels` | List IPsec tunnels bound to ZTNA certificate SNs. |
| `diagnose vpn ikecrypt fallback-reset` | Reset the ikecrypt software fallback status. |
| `diagnose vpn ikecrypt info` | Display ikecrypt daemon information. |
| `diagnose vpn ikecrypt restart` | Restart the ikecrypt daemon. |
| `diagnose vpn ikecrypt valgrind` | Valgrind analysis. |
| `diagnose vpn ikecrypt valgrind disable` | Force daemon to restart. |
| `diagnose vpn ikecrypt valgrind enable` | Force daemon to restart. |
| `diagnose vpn ikecrypt valgrind log` | Valgrind logs. |
| `diagnose vpn ikecrypt valgrind log clear` | Clear logs. |
| `diagnose vpn ikecrypt valgrind log show` | Show logs. |
| `diagnose vpn ikecrypt valgrind memcheck` | Force daemon to restart. |
| `diagnose vpn ikecrypt valgrind memcheck_less` | Force daemon to restart. |
| `diagnose vpn ikecrypt valgrind status` | Show valgrind status. |
| `diagnose vpn ipsec cpu` | Actions for software crypto CPU distributions. |
| `diagnose vpn ipsec cpu clear` | Clear the stats. |
| `diagnose vpn ipsec qat` | Show QAT device information. |
| `diagnose vpn ipsec status` | Show status of IPsec. |
| `diagnose vpn l2tp status` | Display L2TP status. |
| `diagnose vpn l2tp tunnel <ipv4-address>` | List L2TP tunnels. |
| `diagnose vpn mr add <device> <tunnel-id> <mgrp> <vrf>` | Add a multicast route. |
| `diagnose vpn mr del <device> <tunnel-id> <mgrp> <vrf>` | Delete multicast routes. |
| `diagnose vpn mr list-addr <device> <address> <vrf>` | List by multicast address. |
| `diagnose vpn mr list-dev <device>` | List by device. |
| `diagnose vpn mr list-tun <tunnel>` | List by tunnel. |
| `diagnose vpn mr6 add <device> <tunnel-id> <mgrp> <vrf>` | Add a multicast route. |
| `diagnose vpn mr6 del <device> <tunnel-id> <mgrp> <vrf>` | Delete multicast routes. |
| `diagnose vpn mr6 list-addr <device> <address> <vrf>` | List by multicast address. |
| `diagnose vpn mr6 list-dev <device>` | List by device. |
| `diagnose vpn mr6 list-tun <tunnel>` | List by tunnel. |
| `diagnose vpn pptp status` | Display PPTP status. |
| `diagnose vpn ssl app-session <all\|vdom-name\|vfid>` | List all app session in db. |
| `diagnose vpn ssl blocklist` | Agentless VPN blocklist information |
| `diagnose vpn ssl blocklist count <all\|vdom-name\|vfid>` | Print counts of Agentless VPN blocklist |
| `diagnose vpn ssl blocklist del <all\|vdom-name\|vfid\|addr>` | Del Agentless VPN blocklist |
| `diagnose vpn ssl blocklist list <all\|vdom-name\|vfid>` | List Agentless VPN blocklist |
| `diagnose vpn ssl cmdb-cache-log <enable>` | Enable/disable Agentless VPN cmdb cache log. |
| `diagnose vpn ssl debug-filter` | Agentless VPN debug message filter. |
| `diagnose vpn ssl debug-filter clear` | Erase the current filter. |
| `diagnose vpn ssl debug-filter list` | Display the current filter. |
| `diagnose vpn ssl debug-filter negate` | Negate the specified filter parameter. |
| `diagnose vpn ssl debug-filter negate src-addr4` | IPv4 source address. |
| `diagnose vpn ssl debug-filter negate src-addr6` | IPv6 source address. |
| `diagnose vpn ssl debug-filter negate vd` | Virtual domain. |
| `diagnose vpn ssl debug-filter src-addr4 <ipv4-address>` | IPv4 source address range. |
| `diagnose vpn ssl debug-filter src-addr6 <ipv6-address>` | IPv6 source address range. |
| `diagnose vpn ssl dist-usr` | Agentless VPN distinct user information |
| `diagnose vpn ssl dist-usr del <all\|vdom-name\|vfid>` | Del Agentless VPN distinct user |
| `diagnose vpn ssl dist-usr list <all\|vdom-name\|vfid>` | List Agentless VPN distinct users |
| `diagnose vpn ssl info <all\|vdom-name\|vfid>` | Agentless VPN information |
| `diagnose vpn ssl list` | List current connections. |
| `diagnose vpn ssl peer-name` | Agentless VPN Peer information |
| `diagnose vpn ssl peer-name count` | Print counts of Agentless VPN peer information |
| `diagnose vpn ssl peer-name del` | Del Agentless VPN peer information |
| `diagnose vpn ssl peer-name list` | List Agentless VPN peer information |
| `diagnose vpn ssl saml-metadata <SAML name>` | Display Agentless VPN SAML SP metadata for given SAML name. |
| `diagnose vpn ssl statistics <all\|vdom-name\|vfid>` | Agentless VPN statistics |
| `diagnose vpn ssl user-session <all\|vdom-name\|vfid>` | List all user session in db. |
| `diagnose vpn ssl usr-chg` | Agentless VPN user information with password modification |
| `diagnose vpn ssl usr-chg count <all\|vdom-name\|vfid>` | Print counts of Agentless VPN user change information |
| `diagnose vpn ssl usr-chg del <all\|vdom-name\|vfid>` | Del Agentless VPN user change information |
| `diagnose vpn ssl usr-chg list <all\|vdom-name\|vfid>` | List Agentless VPN user change information |
| `diagnose vpn ssl web-mode-test <enable>` | Enable/disable random session ID in proxy URL for testing. |
| `diagnose vpn tunnel bundle-list` | List all bundles. |
| `diagnose vpn tunnel bundle-list name` | List bundle by interface. |
| `diagnose vpn tunnel bundle-list vdom` | List bundle by VDOM. |
| `diagnose vpn tunnel deloutbsa <name> <spi> <spi>` | Remove tunnel sa. |
| `diagnose vpn tunnel dialup-list` | List dialup tunnel. |
| `diagnose vpn tunnel down <phase2> <phase1> <serial>` | Shut down tunnel. |
| `diagnose vpn tunnel fec <phase1> <1>` | FEC statistics. |
| `diagnose vpn tunnel flush` | Flush tunnel SAs. |
| `diagnose vpn tunnel ha-summary <phase1>` | HA role summary. |
| `diagnose vpn tunnel key-life-time <life-time>` | Override configured IPsec SA lifetime with specified value. |
| `diagnose vpn tunnel list` | List all tunnel. |
| `diagnose vpn tunnel list name` | List tunnel by name. |
| `diagnose vpn tunnel list number <begin-index> <end-index>` | List tunnel by number. |
| `diagnose vpn tunnel npu <name> <proxyid> <info-type>` | IPSec information relative to NP driver. |
| `diagnose vpn tunnel npu-debug <action>` | Enable/Disable IPSec debug in NP driver. |
| `diagnose vpn tunnel route4-priority <name> <priority>` | Update tunnel IPv4 route priority. |
| `diagnose vpn tunnel route6-priority <name> <priority>` | Update tunnel IPv6 route priority. |
| `diagnose vpn tunnel stat` | Tunnel statistic info. |
| `diagnose vpn tunnel stat flush` | Flush tunnel stats by name. |
| `diagnose vpn tunnel up <phase2> <phase1> <serial>` | Activate tunnel. |

## diagnose wacs

| Syntax | Description |
|---|---|
| `diagnose wacs clear` | Remove all entries from the database. |
| `diagnose wacs restart` | Restart the daemon and reset the statistical parameters. |
| `diagnose wacs stats` | Show statistics. |

## diagnose wad

| Syntax | Description |
|---|---|
| `diagnose wad cmgr` | Cert Manager diagnostics. |
| `diagnose wad cmgr ssl` | SSL diagnostics. |
| `diagnose wad cmgr ssl dump-global-ca` | Dump Global CA used to build cert chain. |
| `diagnose wad cmgr ssl dump-vdom-ca <vdom>` | Dump VDOM CA used to build cert chain. |
| `diagnose wad cmgr ssl re-sign-cert` | Re-sign cert diagnostics. |
| `diagnose wad cmgr ssl re-sign-cert flush` | Flush re-sign cert cache. |
| `diagnose wad config` | CMDB share memory. |
| `diagnose wad config auth-rule` | list firewall authentication rule |
| `diagnose wad config policy` | list firewall policy details |
| `diagnose wad config proxy-policy` | list firewall explicit policy details |
| `diagnose wad config summary` | list basic stats while building share memory |
| `diagnose wad console-log` | Send WAD log messages to the console. |
| `diagnose wad console-log disable` | Disable logging. |
| `diagnose wad console-log enable` | Enable logging. |
| `diagnose wad csvc` | Cache service diagnostics. |
| `diagnose wad csvc bytecache` | Bytecache diagnostics. |
| `diagnose wad csvc bytecache clear [<index>]` | Purge all entries. |
| `diagnose wad csvc bytecache flush [<index>]` | Reset statistics. |
| `diagnose wad csvc bytecache lists [<index>]` | Show entry lists. |
| `diagnose wad csvc bytecache stats [<index>]` | Show statistics. |
| `diagnose wad csvc bytecache toggle` | Toggle operations to storage. |
| `diagnose wad csvc bytecache toggle all [<index>]` | Set/unset all operations as busy. |
| `diagnose wad csvc bytecache toggle create [<index>]` | Toggle create as busy. |
| `diagnose wad csvc bytecache toggle read [<index>]` | Toggle read as busy. |
| `diagnose wad csvc memcache` | Memcache diagnostics. |
| `diagnose wad csvc memcache clear [<index>]` | Purge all entries. |
| `diagnose wad csvc memcache flush [<index>]` | Reset statistics. |
| `diagnose wad csvc memcache lists [<index>]` | Show entry lists. |
| `diagnose wad csvc memcache stats [<index>]` | Show statistics. |
| `diagnose wad csvc restart [<type>] [<index>]` | Restart cache service. |
| `diagnose wad csvc webcache` | Webcache diagnostics. |
| `diagnose wad csvc webcache clear [<index>]` | Purge all entries. |
| `diagnose wad csvc webcache flush [<index>]` | Reset statistics. |
| `diagnose wad csvc webcache lists [<index>]` | Show entry lists. |
| `diagnose wad csvc webcache stats [<index>]` | Show statistics. |
| `diagnose wad csvc webcache toggle` | Toggle operations to storage. |
| `diagnose wad csvc webcache toggle abort [<index>]` | Toggle abort as busy. |
| `diagnose wad csvc webcache toggle add_ref [<index>]` | Toggle add_ref as busy. |
| `diagnose wad csvc webcache toggle all [<index>]` | Set/unset all operations as busy. |
| `diagnose wad csvc webcache toggle append [<index>]` | Toggle append as busy. |
| `diagnose wad csvc webcache toggle read [<index>]` | Toggle read as busy. |
| `diagnose wad csvc webcache toggle remove [<index>]` | Toggle remove as busy. |
| `diagnose wad csvc webcache toggle update [<index>]` | Toggle update as busy. |
| `diagnose wad debug` | Debug setting. |
| `diagnose wad debug clear` | Clear debug setting. |
| `diagnose wad debug crash` | Saved debug message. |
| `diagnose wad debug crash clear` | Clear saved debug log. |
| `diagnose wad debug crash disable` | Disable saving debug messages when process crashes. |
| `diagnose wad debug crash enable` | Enable saving debug messages when process crashes. |
| `diagnose wad debug crash list` | List a summary of crash logs. |
| `diagnose wad debug crash max <size>` | Max save size. 1-10 (MB) |
| `diagnose wad debug crash read <proc_type> <id>` | Display saved debug log. |
| `diagnose wad debug disable` | Disable debug setting. |
| `diagnose wad debug disable category` | Category debug setting. |
| `diagnose wad debug disable category antiphish` | Anti-Phishing |
| `diagnose wad debug disable category auth` | authentication |
| `diagnose wad debug disable category autotest` | auto test |
| `diagnose wad debug disable category bytecache` | byte cache |
| `diagnose wad debug disable category casb` | casb |
| `diagnose wad debug disable category cifs` | cifs |
| `diagnose wad debug disable category cmgr` | certificate management |
| `diagnose wad debug disable category config` | learn config |
| `diagnose wad debug disable category csvc` | cache service |
| `diagnose wad debug disable category dctx` | debug context |
| `diagnose wad debug disable category detail` | troubleshoot detail |
| `diagnose wad debug disable category device` | device info |
| `diagnose wad debug disable category devuln` | device vulnerability |
| `diagnose wad debug disable category diag` | debug daemon |
| `diagnose wad debug disable category dispatcher` | dispatcher |
| `diagnose wad debug disable category dns` | DNS proxy |
| `diagnose wad debug disable category dskd` | cache disks |
| `diagnose wad debug disable category email` | user email stats |
| `diagnose wad debug disable category ftp` | ftp |
| `diagnose wad debug disable category http` | http |
| `diagnose wad debug disable category http2` | http2 |
| `diagnose wad debug disable category http3` | http3 |
| `diagnose wad debug disable category icap` | icap |
| `diagnose wad debug disable category icap_server` | Local ICAP server |
| `diagnose wad debug disable category icbsvc` | icb service |
| `diagnose wad debug disable category info` | user device info |
| `diagnose wad debug disable category ips` | ips |
| `diagnose wad debug disable category llm` | llm proxy |
| `diagnose wad debug disable category mapi` | mapi |
| `diagnose wad debug disable category memblk` | memory block |
| `diagnose wad debug disable category monitor` | worker health monitor |
| `diagnose wad debug disable category packet` | packet |
| `diagnose wad debug disable category policy` | policy matching |
| `diagnose wad debug disable category policy_test` | firewall policy test |
| `diagnose wad debug disable category proc` | process management |
| `diagnose wad debug disable category quic` | quic |
| `diagnose wad debug disable category quic_cc` | quic congestion control and loss detetction |
| `diagnose wad debug disable category rpc` | rpc |
| `diagnose wad debug disable category scan` | UTM scan |
| `diagnose wad debug disable category scp` | scp |
| `diagnose wad debug disable category session` | session |
| `diagnose wad debug disable category sftp` | sftp |
| `diagnose wad debug disable category socks` | socks |
| `diagnose wad debug disable category ssh` | ssh |
| `diagnose wad debug disable category ssl` | ssl |
| `diagnose wad debug disable category stream` | stream |
| `diagnose wad debug disable category svc_conn` | ztna service connector |
| `diagnose wad debug disable category sys` | sys |
| `diagnose wad debug disable category tfap` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |
| `diagnose wad debug disable category tls_fingerprint` | tls fintgerprint |
| `diagnose wad debug disable category tunnel` | wanopt tunnel |
| `diagnose wad debug disable category uih` | uih |
| `diagnose wad debug disable category video` | cache video |
| `diagnose wad debug disable category vs` | virtual server |
| `diagnose wad debug disable category webcache` | webcache |
| `diagnose wad debug disable category websocket` | websocket |
| `diagnose wad debug disable category ztna_portal` | ztna web portal |
| `diagnose wad debug disable category ztna_relay` | ztna relay |
| `diagnose wad debug disable category ztna_rev_conn` | ztna reverse connector |
| `diagnose wad debug display` | Display setting. |
| `diagnose wad debug display pid` | Pid display in the trace. |
| `diagnose wad debug display pid disable` | Disable pid display. |
| `diagnose wad debug display pid enable` | Enable pid display. |
| `diagnose wad debug enable` | Enable debug setting. |
| `diagnose wad debug enable all` | Enable all debug categories and set to the maximum level. |
| `diagnose wad debug enable category` | Category debug setting. |
| `diagnose wad debug enable category all` | all category |
| `diagnose wad debug enable category antiphish` | Anti-Phishing |
| `diagnose wad debug enable category auth` | authentication |
| `diagnose wad debug enable category autotest` | auto test |
| `diagnose wad debug enable category bytecache` | byte cache |
| `diagnose wad debug enable category casb` | casb |
| `diagnose wad debug enable category cifs` | cifs |
| `diagnose wad debug enable category cmgr` | certificate management |
| `diagnose wad debug enable category config` | learn config |
| `diagnose wad debug enable category csvc` | cache service |
| `diagnose wad debug enable category dctx` | debug context |
| `diagnose wad debug enable category detail` | troubleshoot detail |
| `diagnose wad debug enable category device` | device info |
| `diagnose wad debug enable category devuln` | device vulnerability |
| `diagnose wad debug enable category diag` | debug daemon |
| `diagnose wad debug enable category dispatcher` | dispatcher |
| `diagnose wad debug enable category dns` | DNS proxy |
| `diagnose wad debug enable category dskd` | cache disks |
| `diagnose wad debug enable category email` | user email stats |
| `diagnose wad debug enable category ftp` | ftp |
| `diagnose wad debug enable category http` | http |
| `diagnose wad debug enable category http2` | http2 |
| `diagnose wad debug enable category http3` | http3 |
| `diagnose wad debug enable category icap` | icap |
| `diagnose wad debug enable category icap_server` | Local ICAP server |
| `diagnose wad debug enable category icbsvc` | icb service |
| `diagnose wad debug enable category info` | user device info |
| `diagnose wad debug enable category ips` | ips |
| `diagnose wad debug enable category llm` | llm proxy |
| `diagnose wad debug enable category mapi` | mapi |
| `diagnose wad debug enable category memblk` | memory block |
| `diagnose wad debug enable category monitor` | worker health monitor |
| `diagnose wad debug enable category packet` | packet |
| `diagnose wad debug enable category policy` | policy matching |
| `diagnose wad debug enable category policy_test` | firewall policy test |
| `diagnose wad debug enable category proc` | process management |
| `diagnose wad debug enable category quic` | quic |
| `diagnose wad debug enable category quic_cc` | quic congestion control and loss detetction |
| `diagnose wad debug enable category rpc` | rpc |
| `diagnose wad debug enable category scan` | UTM scan |
| `diagnose wad debug enable category scp` | scp |
| `diagnose wad debug enable category session` | session |
| `diagnose wad debug enable category sftp` | sftp |
| `diagnose wad debug enable category socks` | socks |
| `diagnose wad debug enable category ssh` | ssh |
| `diagnose wad debug enable category ssl` | ssl |
| `diagnose wad debug enable category stream` | stream |
| `diagnose wad debug enable category svc_conn` | ztna service connector |
| `diagnose wad debug enable category sys` | sys |
| `diagnose wad debug enable category tfap` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |
| `diagnose wad debug enable category tls_fingerprint` | tls fintgerprint |
| `diagnose wad debug enable category tunnel` | wanopt tunnel |
| `diagnose wad debug enable category uih` | uih |
| `diagnose wad debug enable category video` | cache video |
| `diagnose wad debug enable category vs` | virtual server |
| `diagnose wad debug enable category webcache` | webcache |
| `diagnose wad debug enable category websocket` | websocket |
| `diagnose wad debug enable category ztna_portal` | ztna web portal |
| `diagnose wad debug enable category ztna_relay` | ztna relay |
| `diagnose wad debug enable category ztna_rev_conn` | ztna reverse connector |
| `diagnose wad debug enable level` | Level debug setting. |
| `diagnose wad debug enable level error` | error |
| `diagnose wad debug enable level info` | information |
| `diagnose wad debug enable level verbose` | verbose |
| `diagnose wad debug enable level warn` | warning |
| `diagnose wad debug ips-db` | Inline-IPS database. |
| `diagnose wad debug ips-db status` | Inline-IPS database status. |
| `diagnose wad debug ips-filter` | Inline IPS debug filter setting. |
| `diagnose wad debug ips-filter aid <id,id,...>` | Enable debug for a list of attack IDs. |
| `diagnose wad debug ips-filter all` | Enable debug filter for all rules |
| `diagnose wad debug ips-filter clear` | Clear debug filter |
| `diagnose wad debug ips-filter show` | Show current debug filter |
| `diagnose wad debug ips-filter vid <id,id,...>` | Enable debug for a list of vulnerability IDs. |
| `diagnose wad debug save-http-req-crash` | Save HTTP request when WAD worker crashes. |
| `diagnose wad debug save-http-req-crash disable` | Disable saving HTTP request when WAD worker crashes. |
| `diagnose wad debug save-http-req-crash enable` | Enable saving HTTP request when WAD worker crashes. |
| `diagnose wad debug show` | Show debug setting. |
| `diagnose wad dev` | Dev. diagnostics. |
| `diagnose wad dev fcnacd` | Emulate fcnacd messages. |
| `diagnose wad dev fcnacd delete` | Delete a device by uid, sn, and tenant id. (EC_LLS_ZTNA_CMD_DEV_DELETE) |
| `diagnose wad dev fcnacd ip-err` | Generate an EMS IP address error response. (EC_LLS_ZTNA_CMD_FIND_BY_IPVD_ER_CODE) |
| `diagnose wad dev fcnacd uid-err` | Generate an EMS UID error response. (EC_LLS_ZTNA_CMD_FIND_BY_UID) |
| `diagnose wad dev fcnacd update` | Insert a dummy device. (EC_LLS_ZTNA_CMD_DEV_UPDATE) |
| `diagnose wad dev flush-worker-cache` | Flush wad workers' dev caches. |
| `diagnose wad dev query-by` | Query a device. |
| `diagnose wad dev query-by ipv4` | Query by IPv4 address. |
| `diagnose wad dev query-by ipv6` | Query by IPv6 address. |
| `diagnose wad dev query-by uid` | Query by UID. |
| `diagnose wad dev-vuln` | Device vulnerability diagnostics. |
| `diagnose wad dev-vuln query` | Query dev-vuln by vendor=<xxx>&version=<xxx>&product=<xxx>&model=<xxx> |
| `diagnose wad dev-vuln query-by-id` | Query dev-vuln by vulnerability id=<xxx>. |
| `diagnose wad dev-vuln query-ftgd` | Query dev-vuln by vendor=<xxx>&version=<xxx>&product=<xxx>&model=<xxx> |
| `diagnose wad filter` | Filter for listing sessions or tunnels. |
| `diagnose wad filter clear` | Erase current filter settings. |
| `diagnose wad filter dport <port>` | Destination port range to filter by. |
| `diagnose wad filter drop-unknown-session <Drop unknown sessions>` | Enable drop message unknown sessions. |
| `diagnose wad filter dst <ip-address>` | Destination address range to filter by. |
| `diagnose wad filter dst6 <ip-address6>` | Destination address6 range to filter by. |
| `diagnose wad filter explicit-policy <index>` | Index of explicit-policy. -1 matches all. |
| `diagnose wad filter firewall-policy <index>` | Index of firewall-policy. -1 matches all. |
| `diagnose wad filter list` | Display current filter. |
| `diagnose wad filter negate <parm>` | Negate the specified filter parameter. |
| `diagnose wad filter process-id <Process ID>` | Select process ID to filter by. |
| `diagnose wad filter process-id-by-src <ip-address>` | Process id affined with the selected source IPv4/IPv6 to filter by. |
| `diagnose wad filter process-type <Process types (0 = disable):>` | Select process type to filter by. |
| `diagnose wad filter protocol <http> <mapi> <cifs> <ftp> <tcp>` | Select protocols to filter by. |
| `diagnose wad filter proxy-policy-list-increment <increment steps>` | Increment in steps per proxy policy list call. |
| `diagnose wad filter sport <port>` | Source port range to filter by. |
| `diagnose wad filter src <ip-address>` | Source address range to filter by. |
| `diagnose wad filter src6 <ip-address6>` | Source address6 range to filter by. |
| `diagnose wad filter vd <vdom>` | Virtual Domain Name. |
| `diagnose wad health` | Check WAD processes status for handling diagnose commands and file system health. |
| `diagnose wad health debug` | Check WAD debug daemon status for handling dianose commands. |
| `diagnose wad health fs <File system type (0 = all):> <Lines>` | Check file system health. |
| `diagnose wad health worker` | Check WAD worker processes status for handling dianose commands. |
| `diagnose wad history` | Statistics history. |
| `diagnose wad history clear` | Clear statistics history. |
| `diagnose wad icap` | ICAP diagnostics. |
| `diagnose wad icap list` | List ICAP servers |
| `diagnose wad kxp` | SSL KXP diagnostics. |
| `diagnose wad kxp clear` | Clear all KXP queue stats. |
| `diagnose wad kxp list` | List KXP queue size. |
| `diagnose wad memory` | WAD memory diagnostics. |
| `diagnose wad memory mem-chaos` | Memory chaos testing. |
| `diagnose wad memory mem-chaos set <funcname> <line>` | Set enforced malloc failure call point. |
| `diagnose wad memory monitor` | Monitor wad memory usage. |
| `diagnose wad memory monitor disable` | Disable wad memory monitor. |
| `diagnose wad memory monitor enable` | Enable wad memory monitor. |
| `diagnose wad memory monitor interval <Integer>` | Set the time interval (in min) for memory monitoring. |
| `diagnose wad memory monitor list` | List wad memory monitor parameters. |
| `diagnose wad memory monitor max-report-files <Integer>` | Max number of report files to save. |
| `diagnose wad memory monitor mem-threshold-red <Integer>` | Set threshold at which wad workers' total memory usage triggers saving memory report in a disk file. |
| `diagnose wad memory overused <Integer>` | List suspiciously overused WAD memory buckets. |
| `diagnose wad memory report` | List a report of wad memory usage. |
| `diagnose wad memory sum` | Sum all WAD process memory modules stats. |
| `diagnose wad memory track <Integer>` | Track cmem alloc. |
| `diagnose wad memory workers` | List WAD worker memory modules. |
| `diagnose wad process` | Wad process diagnostics. |
| `diagnose wad process algo <index> <cmd> <cmd>` | Diagnose algo process. |
| `diagnose wad process byte-cache <index> <cmd> <cmd>` | Diagnose byte-cache process. |
| `diagnose wad process cache-service-cs <index> <cmd> <cmd>` | Diagnose cache-service-cs process. |
| `diagnose wad process cache-service-db <index> <cmd> <cmd>` | Diagnose cache-service-db process. |
| `diagnose wad process cert-inspection <index> <cmd> <cmd>` | Diagnose cert-inspection process. |
| `diagnose wad process cert-manager <index> <cmd> <cmd>` | Diagnose cert-manager process. |
| `diagnose wad process config-notify <index> <cmd> <cmd>` | Diagnose config-notify process. |
| `diagnose wad process debug <index> <cmd> <cmd>` | Diagnose debug process. |
| `diagnose wad process dispatcher <index> <cmd> <cmd>` | Diagnose dispatcher process. |
| `diagnose wad process informer <index> <cmd> <cmd>` | Diagnose informer process. |
| `diagnose wad process inline-ips-pktlog <index> <cmd> <cmd>` | Diagnose inline-ips-pktlog process. |
| `diagnose wad process manager <index> <cmd> <cmd>` | Diagnose manager process. |
| `diagnose wad process object-cache <index> <cmd> <cmd>` | Diagnose object-cache process. |
| `diagnose wad process reverse-connector <index> <cmd> <cmd>` | Diagnose reverse-connector process. |
| `diagnose wad process staled-worker <index> <cmd> <cmd>` | Diagnose staled-worker process. |
| `diagnose wad process unit-test <index> <cmd> <cmd>` | Diagnose unit-test process. |
| `diagnose wad process user-info <index> <cmd> <cmd>` | Diagnose user-info process. |
| `diagnose wad process user-info-history <index> <cmd> <cmd>` | Diagnose user-info-history process. |
| `diagnose wad process worker <index> <cmd> <cmd>` | Diagnose worker process. |
| `diagnose wad process YouTube-filter-cache-service <index> <cmd> <cmd>` | Diagnose YouTube-filter-cache-service process. |
| `diagnose wad report` | A consolidated report and shorthand access to various 'diag test app xxx' commands. |
| `diagnose wad report policy` | Wad policy related diagnostics. |
| `diagnose wad report session` | Wad TCP, HTTP, and FTP session related diagnostics. |
| `diagnose wad report user` | Wad user and auth related diagnostics. |
| `diagnose wad restore` | Restore configuration defaults. |
| `diagnose wad restore cdn-rules` | Restore default cdn rules. |
| `diagnose wad restore cdn-rules all` | Restore default cdn rules. |
| `diagnose wad session` | Session diagnostics. |
| `diagnose wad session clear` | Clear all active sessions. |
| `diagnose wad session count` | Count active sessions. |
| `diagnose wad session list` | List active sessions. |
| `diagnose wad session list-http2` | List active http2 sessions. |
| `diagnose wad session list-http3` | List active http3 sessions. |
| `diagnose wad stats <action>` | Statistics. |
| `diagnose wad stats algo.antiphish <action>` | Show antiphish statistics. |
| `diagnose wad stats algo.casb <action>` | Show casb statistics. |
| `diagnose wad stats algo.fw_policy <action>` | Show fw_policy statistics. |
| `diagnose wad stats algo.icap_client <action>` | Show icap_client statistics. |
| `diagnose wad stats algo.inet_app <action>` | Show inet_app statistics. |
| `diagnose wad stats algo.ips_builder <action>` | Show ips_builder statistics. |
| `diagnose wad stats algo.krl <action>` | Show krl statistics. |
| `diagnose wad stats algo.pattern_match <action>` | Show pattern_match statistics. |
| `diagnose wad stats algo.proc_common <action>` | Show proc_common statistics. |
| `diagnose wad stats algo.sec_prof <action>` | Show sec_prof statistics. |
| `diagnose wad stats algo.ssl <action>` | Show ssl statistics. |
| `diagnose wad stats algo.stream <action>` | Show stream statistics. |
| `diagnose wad stats algo.wisp <action>` | Show wisp statistics. |
| `diagnose wad stats cache_service <action>` | Show proc_cache_service statistics. |
| `diagnose wad stats cache_service.proc_common <action>` | Show proc_common statistics. |
| `diagnose wad stats cache_service.tcp <action>` | Show tcp statistics. |
| `diagnose wad stats cic.proc_common <action>` | Show proc_common statistics. |
| `diagnose wad stats cic.ssl_cic <action>` | Show ssl_cic statistics. |
| `diagnose wad stats cmgr <action>` | Show proc_cmgr statistics. |
| `diagnose wad stats cmgr.app_eng <action>` | Show app_eng statistics. |
| `diagnose wad stats cmgr.cert_service <action>` | Show cert_service statistics. |
| `diagnose wad stats cmgr.cmgr_self <action>` | Show cmgr_self statistics. |
| `diagnose wad stats cmgr.fnbam <action>` | Show fnbam statistics. |
| `diagnose wad stats cmgr.http_engine <action>` | Show http_engine statistics. |
| `diagnose wad stats cmgr.http_msg <action>` | Show http_msg statistics. |
| `diagnose wad stats cmgr.proc_common <action>` | Show proc_common statistics. |
| `diagnose wad stats cmgr.ssl <action>` | Show ssl statistics. |
| `diagnose wad stats cmgr.stream <action>` | Show stream statistics. |
| `diagnose wad stats cmgr.tcp <action>` | Show tcp statistics. |
| `diagnose wad stats common <action>` | Show proc statistics. |
| `diagnose wad stats config.conf_event <action>` | Show conf_event statistics. |
| `diagnose wad stats config.config <action>` | Show config statistics. |
| `diagnose wad stats config.sscan <action>` | Show sscan statistics. |
| `diagnose wad stats debug <action>` | Show proc_debug statistics. |
| `diagnose wad stats debug.crash_handler <action>` | Show crash_handler statistics. |
| `diagnose wad stats debug.proc_common <action>` | Show proc_common statistics. |
| `diagnose wad stats dev_vuln <action>` | Show proc_dev_vuln statistics. |
| `diagnose wad stats dev_vuln.app_eng <action>` | Show app_eng statistics. |
| `diagnose wad stats dev_vuln.dev_vuln_self <action>` | Show dev_vuln_self statistics. |
| `diagnose wad stats dev_vuln.dns_req <action>` | Show dns_req statistics. |
| `diagnose wad stats dev_vuln.proc_common <action>` | Show proc_common statistics. |
| `diagnose wad stats dev_vuln.ssl <action>` | Show ssl statistics. |
| `diagnose wad stats dev_vuln.tcp <action>` | Show tcp statistics. |
| `diagnose wad stats dev_vuln.user_email <action>` | Show user_email statistics. |
| `diagnose wad stats dispatcher <action>` | Show proc_dispatcher statistics. |
| `diagnose wad stats dispatcher.cifs <action>` | Show cifs statistics. |
| `diagnose wad stats dispatcher.dispatcher_self <action>` | Show dispatcher_self statistics. |
| `diagnose wad stats dispatcher.dns_proxy <action>` | Show dns_proxy statistics. |
| `diagnose wad stats dispatcher.http_msg <action>` | Show http_msg statistics. |
| `diagnose wad stats dispatcher.icap_local_server <action>` | Show icap_local_server statistics. |
| `diagnose wad stats dispatcher.llm <action>` | Show llm statistics. |
| `diagnose wad stats dispatcher.ssh <action>` | Show ssh statistics. |
| `diagnose wad stats dispatcher.tcp <action>` | Show tcp statistics. |
| `diagnose wad stats informer <action>` | Show proc_informer statistics. |
| `diagnose wad stats informer.dev_info <action>` | Show dev_info statistics. |
| `diagnose wad stats informer.fsae <action>` | Show fsae statistics. |
| `diagnose wad stats informer.informer_dev <action>` | Show informer_dev statistics. |
| `diagnose wad stats informer.informer_self <action>` | Show informer_self statistics. |
| `diagnose wad stats informer.proc_common <action>` | Show proc_common statistics. |
| `diagnose wad stats informer.usr_info_common <action>` | Show usr_info_common statistics. |
| `diagnose wad stats informer.ztna_jwt <action>` | Show ztna_jwt statistics. |
| `diagnose wad stats mgr <action>` | Show proc_mgr statistics. |
| `diagnose wad stats mgr.proc_common <action>` | Show proc_common statistics. |
| `diagnose wad stats rev_conn <action>` | Show proc_rev_conn statistics. |
| `diagnose wad stats rev_conn.http_engine <action>` | Show http_engine statistics. |
| `diagnose wad stats rev_conn.http_msg <action>` | Show http_msg statistics. |
| `diagnose wad stats rev_conn.pattern_match <action>` | Show pattern_match statistics. |
| `diagnose wad stats rev_conn.proc_common <action>` | Show proc_common statistics. |
| `diagnose wad stats rev_conn.ssl <action>` | Show ssl statistics. |
| `diagnose wad stats rev_conn.stream <action>` | Show stream statistics. |
| `diagnose wad stats rev_conn.tcp <action>` | Show tcp statistics. |
| `diagnose wad stats uih <action>` | Show proc_uih statistics. |
| `diagnose wad stats uih.uih_self <action>` | Show uih_self statistics. |
| `diagnose wad stats usr_info <action>` | Show proc_usr_info statistics. |
| `diagnose wad stats usr_info.dev_info <action>` | Show dev_info statistics. |
| `diagnose wad stats usr_info.dns_req <action>` | Show dns_req statistics. |
| `diagnose wad stats usr_info.fnbam <action>` | Show fnbam statistics. |
| `diagnose wad stats usr_info.ftgd_agent <action>` | Show ftgd_agent statistics. |
| `diagnose wad stats usr_info.pattern_match <action>` | Show pattern_match statistics. |
| `diagnose wad stats usr_info.proc_common <action>` | Show proc_common statistics. |
| `diagnose wad stats usr_info.ssl <action>` | Show ssl statistics. |
| `diagnose wad stats usr_info.stream <action>` | Show stream statistics. |
| `diagnose wad stats usr_info.tcp <action>` | Show tcp statistics. |
| `diagnose wad stats usr_info.user_device_store <action>` | Show user_device_store statistics. |
| `diagnose wad stats usr_info.user_email <action>` | Show user_email statistics. |
| `diagnose wad stats usr_info.usr_info_self <action>` | Show usr_info_self statistics. |
| `diagnose wad stats vfcs <action>` | Show proc_vfcs statistics. |
| `diagnose wad stats vfcs.proc_common <action>` | Show proc_common statistics. |
| `diagnose wad stats worker <action>` | Show proc_worker statistics. |
| `diagnose wad stats worker.app_eng <action>` | Show app_eng statistics. |
| `diagnose wad stats worker.app_mgr <action>` | Show app_mgr statistics. |
| `diagnose wad stats worker.auth_rule <action>` | Show auth_rule statistics. |
| `diagnose wad stats worker.auth_user <action>` | Show auth_user statistics. |
| `diagnose wad stats worker.cache_store <action>` | Show cache_store statistics. |
| `diagnose wad stats worker.casb <action>` | Show casb statistics. |
| `diagnose wad stats worker.cert_cache <action>` | Show cert_cache statistics. |
| `diagnose wad stats worker.chunk_cache <action>` | Show chunk_cache statistics. |
| `diagnose wad stats worker.cifs <action>` | Show cifs statistics. |
| `diagnose wad stats worker.conf_fd <action>` | Show conf_fd statistics. |
| `diagnose wad stats worker.conn_pool <action>` | Show conn_pool statistics. |
| `diagnose wad stats worker.db <action>` | Show db statistics. |
| `diagnose wad stats worker.dev_info <action>` | Show dev_info statistics. |
| `diagnose wad stats worker.digest <action>` | Show digest statistics. |
| `diagnose wad stats worker.dns_req <action>` | Show dns_req statistics. |
| `diagnose wad stats worker.fast_match <action>` | Show fast_match statistics. |
| `diagnose wad stats worker.fsae <action>` | Show fsae statistics. |
| `diagnose wad stats worker.ftgd_agent <action>` | Show ftgd_agent statistics. |
| `diagnose wad stats worker.ftp <action>` | Show ftp statistics. |
| `diagnose wad stats worker.fw_policy <action>` | Show fw_policy statistics. |
| `diagnose wad stats worker.http_auth <action>` | Show http_auth statistics. |
| `diagnose wad stats worker.http_engine <action>` | Show http_engine statistics. |
| `diagnose wad stats worker.http_ffbk <action>` | Show http_ffbk statistics. |
| `diagnose wad stats worker.http_msg <action>` | Show http_msg statistics. |
| `diagnose wad stats worker.http_srv_selector <action>` | Show http_srv_selector statistics. |
| `diagnose wad stats worker.icap_client <action>` | Show icap_client statistics. |
| `diagnose wad stats worker.icap_parser <action>` | Show icap_parser statistics. |
| `diagnose wad stats worker.icap_remote_server <action>` | Show icap_remote_server statistics. |
| `diagnose wad stats worker.inet_app <action>` | Show inet_app statistics. |
| `diagnose wad stats worker.infection_cache <action>` | Show infection_cache statistics. |
| `diagnose wad stats worker.krb_pac <action>` | Show krb_pac statistics. |
| `diagnose wad stats worker.krl <action>` | Show krl statistics. |
| `diagnose wad stats worker.kwd_dfa <action>` | Show kwd_dfa statistics. |
| `diagnose wad stats worker.ldap <action>` | Show ldap statistics. |
| `diagnose wad stats worker.oidc <action>` | Show oidc statistics. |
| `diagnose wad stats worker.pattern_match <action>` | Show pattern_match statistics. |
| `diagnose wad stats worker.policy_profile <action>` | Show policy_profile statistics. |
| `diagnose wad stats worker.proc_common <action>` | Show proc_common statistics. |
| `diagnose wad stats worker.protos <action>` | Show protos statistics. |
| `diagnose wad stats worker.quic <action>` | Show quic statistics. |
| `diagnose wad stats worker.scan_cache <action>` | Show scan_cache statistics. |
| `diagnose wad stats worker.sec_prof <action>` | Show sec_prof statistics. |
| `diagnose wad stats worker.smb_prot <action>` | Show smb_prot statistics. |
| `diagnose wad stats worker.ssh <action>` | Show ssh statistics. |
| `diagnose wad stats worker.ssl_cic <action>` | Show ssl_cic statistics. |
| `diagnose wad stats worker.stream <action>` | Show stream statistics. |
| `diagnose wad stats worker.tcp <action>` | Show tcp statistics. |
| `diagnose wad stats worker.tls_fgpt_svc_cp <action>` | Show tls_fgpt_svc_cp statistics. |
| `diagnose wad stats worker.traffic_mirror <action>` | Show traffic_mirror statistics. |
| `diagnose wad stats worker.tunnel <action>` | Show tunnel statistics. |
| `diagnose wad stats worker.usr_info_common <action>` | Show usr_info_common statistics. |
| `diagnose wad stats worker.websocket <action>` | Show websocket statistics. |
| `diagnose wad stats worker.wisp <action>` | Show wisp statistics. |
| `diagnose wad stats worker.worker_self <action>` | Show worker_self statistics. |
| `diagnose wad stats worker.wp_profile <action>` | Show wp_profile statistics. |
| `diagnose wad stats worker.ztna_jwt <action>` | Show ztna_jwt statistics. |
| `diagnose wad stream-scan` | Stream scan diagnostics. |
| `diagnose wad stream-scan av-intf` | Enable/disable AV interface. |
| `diagnose wad stream-scan av-intf disable` | Disable stream scan AV interface and restart workers. |
| `diagnose wad stream-scan av-intf enable` | Enable stream scan AV interface and restart workers. |
| `diagnose wad stream-scan av-test <command> <worker-id>` | AV Engine diagnostics. |
| `diagnose wad tenant` | CASB tenant diagnostics. |
| `diagnose wad tenant list [<index>]` | List CASB tenant cache from all workers. |
| `diagnose wad toggle` | Toggle diagnose method(direct/debug proc). |
| `diagnose wad tunnel` | Tunnel diagnostics. |
| `diagnose wad tunnel clear` | Clear all active tunnels. |
| `diagnose wad tunnel list <id>` | List active tunnels. |
| `diagnose wad uih` | User info history diagnostics. |
| `diagnose wad uih chart` | Display summary or range of entries of Chart DB. |
| `diagnose wad uih chart range` | Display chart DB entries for <vdom> from <start> to <end>. |
| `diagnose wad uih chart summary` | Display summary of Chart DB for <vdom>. |
| `diagnose wad user` | User diagnostics. |
| `diagnose wad user clear <ID> <IP> <VDOM>` | Clear all users or clear a particular user using: diagnose wad user clear <ID> <IP\|IPv6> <VDOM>. |
| `diagnose wad user device` | Get device info. |
| `diagnose wad user domain-controller` | Test connectivity with domain-controller. |
| `diagnose wad user domain-controller dns` | Test DNS resolve function. |
| `diagnose wad user domain-controller dns list` | Show DNS discover status on all configured user domain-controller. |
| `diagnose wad user domain-controller dns test` | Test if DNS discover function works for all configured user domain-controller. |
| `diagnose wad user exchange` | Test connectivity with user-exchange. |
| `diagnose wad user exchange get-matches` | Test exact match search for Administrator. |
| `diagnose wad user exchange query-rows` | Show address-book database up to 50 entries. |
| `diagnose wad user exchange reset` | Close all connections related to user-exchange. |
| `diagnose wad user exchange resolve-names` | Test pattern match search for Administrator. |
| `diagnose wad user exchange test-auto-discover` | Test if automatic discovery can work on all configured user-exchanges. |
| `diagnose wad user explicit-proxy-users [verbose]` | Number of active users that have been processed by WAD. |
| `diagnose wad user list` | List proxy users. |
| `diagnose wad webcache` | Web cache statistics. |
| `diagnose wad webcache clear` | Clear web cache statistics. |
| `diagnose wad webcache list <period>` | List web cache statistics. |
| `diagnose wad worker` | Worker diagnostics. |
| `diagnose wad worker async-ut [<index>]` | Async Unit Test. |
| `diagnose wad worker avscan` | Scan results statistics. |
| `diagnose wad worker avscan clear` | Clear scan results statistics. |
| `diagnose wad worker avscan list` | List scan results statistics. |
| `diagnose wad worker bytecache` | Bytecache diagnostics. |
| `diagnose wad worker bytecache clear [<index>]` | Purge all entries. |
| `diagnose wad worker bytecache flush [<index>]` | Reset statistics. |
| `diagnose wad worker bytecache stats [<index>]` | Show statistics. |
| `diagnose wad worker bytecache toggle` | Toggle operations. |
| `diagnose wad worker bytecache toggle all [<index>]` | Set/unset all operations as busy. |
| `diagnose wad worker bytecache toggle config [<index>]` | Toggle worker bytecache config. |
| `diagnose wad worker bytecache toggle create [<index>]` | Toggle create as busy. |
| `diagnose wad worker bytecache toggle read [<index>]` | Toggle read as busy. |
| `diagnose wad worker cookie` | Cookie information. |
| `diagnose wad worker cookie clear-cors` | Clear cookie cors info. |
| `diagnose wad worker cookie list-cors` | Show cookie cors info. |
| `diagnose wad worker cookie map` | Show cookie map info. |
| `diagnose wad worker debug` | Debug diagnostics. |
| `diagnose wad worker debug try-not-abort` | Don't abort if memory malloc failed (e.g. wad_accept). |
| `diagnose wad worker filter` | Show filter statistics. |
| `diagnose wad worker filter clear` | Clear filter statistics. |
| `diagnose wad worker filter list` | List filter statistics. |
| `diagnose wad worker http` | HTTP diagnostics. |
| `diagnose wad worker http flush-header-client-cert-cache` | Flush cache for header-client-cert. |
| `diagnose wad worker http hide-cred-hdr` | Hide HTTP credential headers in log. |
| `diagnose wad worker http show-cred-hdr` | Show HTTP credential headers in log. |
| `diagnose wad worker llm` | LLM Proxy diagnostics. |
| `diagnose wad worker llm profile [<index>]` | Show LLM Proxy profiles info. |
| `diagnose wad worker llm server [<index>]` | Show LLM Proxy servers info. |
| `diagnose wad worker memcache` | Memcache diagnostics. |
| `diagnose wad worker memcache clear [<index>]` | Purge all entries. |
| `diagnose wad worker memcache flush [<index>]` | Reset statistics. |
| `diagnose wad worker memcache stats [<index>]` | Show statistics. |
| `diagnose wad worker memcache toggle` | Toggle operations. |
| `diagnose wad worker memcache toggle all [<index>]` | Set/unset all operations as busy. |
| `diagnose wad worker memcache toggle config [<index>]` | Toggle worker memcache config. |
| `diagnose wad worker memcache toggle create [<index>]` | Toggle create as busy. |
| `diagnose wad worker memcache toggle read [<index>]` | Toggle read as busy. |
| `diagnose wad worker memory` | Memory diagnostics. |
| `diagnose wad worker memory list-modules` | List memory modules. |
| `diagnose wad worker oidc` | OpenID Connect diagnostics. |
| `diagnose wad worker oidc clear-jwks [<index>]` | [DEBUG] Clear JWKS cache. |
| `diagnose wad worker oidc dump-http-body` | [DEBUG] OIDC discovery and JWKS HTTP response body dump setting. |
| `diagnose wad worker oidc dump-http-body disable` | Disable OIDC discovery and JWKS HTTP response body dump. |
| `diagnose wad worker oidc dump-http-body enable` | Enable OIDC discovery and JWKS HTTP response body dump. |
| `diagnose wad worker oidc dump-http-body show` | Show OIDC discovery and JWKS HTTP response body dump setting. |
| `diagnose wad worker oidc refresh-server [<index>]` | Refresh OpenID Connect discovery servers. |
| `diagnose wad worker oidc servers [<index>]` | Show OpenID Connect servers info. |
| `diagnose wad worker oidc sessions [<index>]` | Show OpenID Connect sessions info. |
| `diagnose wad worker peer` | Show peer statistics. |
| `diagnose wad worker peer clear` | Clear peer statistics. |
| `diagnose wad worker peer list` | List peer statistics. |
| `diagnose wad worker policy` | Show policy statistics. |
| `diagnose wad worker policy clear` | Clear policy statistics. |
| `diagnose wad worker policy list` | List policy statistics. |
| `diagnose wad worker restart [<index>]` | Restart workers. |
| `diagnose wad worker saml [<index>]` | Show saml sessions and GrpSID cache info. |
| `diagnose wad worker scripts` | Show scripts statistics. |
| `diagnose wad worker scripts clear` | Clear scripts statistics. |
| `diagnose wad worker scripts list` | List scripts statistics. |
| `diagnose wad worker ssl` | SSL diagnostics. |
| `diagnose wad worker ssl dump-global-ca [<index>]` | Dump Global CA used to build cert chain. |
| `diagnose wad worker ssl dump-vdom-ca <vdom> [<index>]` | Dump VDOM CA used to build cert chain. |
| `diagnose wad worker ssl re-sign-cert` | Re-sign cert diagnostics. |
| `diagnose wad worker ssl re-sign-cert flush [<index>]` | Flush re-sign cert cache. |
| `diagnose wad worker ssl remote-cert` | Remote server cert diagnostics. |
| `diagnose wad worker ssl remote-cert flush [<index>]` | Flush remote server cert cache. |
| `diagnose wad worker ssl remote-cert list` | List remote server cert cache. |
| `diagnose wad worker ut [<index>]` | Unit Test. |
| `diagnose wad worker webcache` | Webcache diagnostics. |
| `diagnose wad worker webcache clear [<index>]` | Purge all entries. |
| `diagnose wad worker webcache flush [<index>]` | Reset statistics. |
| `diagnose wad worker webcache stats [<index>]` | Show statistics. |
| `diagnose wad worker webcache summary` | List statistics summary. |
| `diagnose wad worker webcache toggle` | Toggle operations. |
| `diagnose wad worker webcache toggle abort [<index>]` | Toggle abort as busy. |
| `diagnose wad worker webcache toggle add_ref [<index>]` | Toggle add_ref as busy. |
| `diagnose wad worker webcache toggle all [<index>]` | Set/unset all operations as busy. |
| `diagnose wad worker webcache toggle append [<index>]` | Toggle append as busy. |
| `diagnose wad worker webcache toggle config [<index>]` | Toggle worker webcache config. |
| `diagnose wad worker webcache toggle create [<index>]` | Toggle create as busy. |
| `diagnose wad worker webcache toggle read [<index>]` | Toggle read as busy. |
| `diagnose wad worker webcache toggle remove [<index>]` | Toggle remove as busy. |
| `diagnose wad worker webcache toggle resolve [<index>]` | Toggle resolve as busy. |
| `diagnose wad worker webcache toggle update [<index>]` | Toggle update as busy. |
| `diagnose wad worker ztna-webportal` | ZTNA Webportal diagnostics. |
| `diagnose wad worker ztna-webportal mirror-static <URL>` | setup the mirror for static URLs. |
| `diagnose wad ztna-web-proxy` | Show connectivity status with the real server. |
| `diagnose wad ztna-web-proxy health-check` | Show connectivity status with the real server. |
| `diagnose wad ztna-web-proxy health-check status` | Show connectivity status with the real server. |

## diagnose wadbd

| Syntax | Description |
|---|---|
| `diagnose wadbd clear` | Remove all entries from the database. |
| `diagnose wadbd restart` | Restart the daemon and reset the statistical parameters. |
| `diagnose wadbd stats` | Show statistics. |

## diagnose waf

| Syntax | Description |
|---|---|
| `diagnose waf dump` | Dump WAF name table. |
| `diagnose waf info` | Init WAF name table. |

## diagnose webfilter

| Syntax | Description |
|---|---|
| `diagnose webfilter bword` | Web banned word match filter. |
| `diagnose webfilter bword matchfilter <filter string>` | Filtered list display. |
| `diagnose webfilter fortiguard` | FortiGuard Web Filter information |
| `diagnose webfilter fortiguard cache` | Display WF cache content. |
| `diagnose webfilter fortiguard cache dump` | Display WF cache contents. |
| `diagnose webfilter fortiguard cache obs` | Display WF cache OBS info. |
| `diagnose webfilter fortiguard cache prefix` | Display WF cache contents of prefix type. |
| `diagnose webfilter fortiguard cache tree` | Display WF cache in tree format. |
| `diagnose webfilter fortiguard cache ttl` | Display WF cache TTL list. |
| `diagnose webfilter fortiguard override` | Display override content. |
| `diagnose webfilter fortiguard override all-admin-override` | Display admin override entries of all vdoms. |
| `diagnose webfilter fortiguard override all-user-override` | Display user override entries of all vdoms. |
| `diagnose webfilter fortiguard override all-warning` | Display warning/authentication entries of all vdoms. |
| `diagnose webfilter fortiguard override obs` | Display override cache OBS info. |
| `diagnose webfilter fortiguard override statistics` | Display override cache statistics. |
| `diagnose webfilter fortiguard statistics` | Rating cache and daemon statistics. |
| `diagnose webfilter fortiguard statistics flush` | Flush rating cache and daemon statistics. |
| `diagnose webfilter fortiguard statistics list` | Display rating cache and daemon statistics. |
| `diagnose webfilter quota` | Urlfilter daemon quota information. |
| `diagnose webfilter quota list` | Display urlfilter daemon quota list. |
| `diagnose webfilter stats` | Proxy and flow webfilter statistics. |
| `diagnose webfilter stats clear <vdname>` | Clear webfilter statistics. |
| `diagnose webfilter stats list <vdname>` | Display webfilter statistics. |

## diagnose web-svc

| Syntax | Description |
|---|---|
| `diagnose web-svc performance` | Performance diagnose commands. |
| `diagnose web-svc performance mem-stats` | Memory statistics. |
| `diagnose web-svc performance memoize-stats` | Event log map. |
| `diagnose web-svc performance metrics` | Performance metrics. |
| `diagnose web-svc performance v8-stats` | V8 heap statistics. |
| `diagnose web-svc performance websocket` | Dump active WebSocket connections. |
| `diagnose web-svc server` | Server information. |
| `diagnose web-svc server http` | HTTP server. |
| `diagnose web-svc server http client-connection` | External HTTP client connections. |
| `diagnose web-svc server http counters` | Monotonic HTTP server kill counters since node boot (volatile, in-memory). |
| `diagnose web-svc server http rate-limit` | Rate limit service. |
| `diagnose web-svc server http rate-limit clear <ip>` | Clear data for the rate limiting connection tracking and violations. If no IP is specified, all data is cleared. |
| `diagnose web-svc server http rate-limit details` | Summary of rate-limited clients (use ip-details for the full record of one entry). |
| `diagnose web-svc server http rate-limit ip-details <id>` | Full rate-limit record for one entry, by ID from 'details'. |
| `diagnose web-svc server http rate-limit last-kills` | Most recent rate limit denials and request monitor kills (volatile, 64-entry ring). |
| `diagnose web-svc server http show-effective` | Configured vs live HTTP server knob values, with staleness verdicts. |
| `diagnose web-svc server http state` | State of the HTTP server. |
| `diagnose web-svc state` | State. |
| `diagnose web-svc state cron` | State of the web-svc cron scheduler jobs. |
| `diagnose web-svc state security-fabric` | State of the Security Fabric topology. |

## diagnose web-ui

| Syntax | Description |
|---|---|
| `diagnose web-ui api-cache` | shows statistics of REST API caching. |
| `diagnose web-ui api-cache statistic` | Show REST API cache statistics. |
| `diagnose web-ui api-stats` | REST API performance statistics. |
| `diagnose web-ui api-stats disable` | Disable REST API performance statistics. |
| `diagnose web-ui api-stats enable` | Enable REST API performance statistics. |
| `diagnose web-ui api-stats list <api-uri>` | List all REST API performance statistics. |
| `diagnose web-ui api-stats reset` | Reset all REST API performance statistics. |
| `diagnose web-ui api-stats status` | Status of REST API performance statistics. |
| `diagnose web-ui backtrace` | Web-ui backtrace. |
| `diagnose web-ui backtrace clear` | Clear all backtrace log. |
| `diagnose web-ui backtrace disable` | Disable web-ui backtrace. |
| `diagnose web-ui backtrace enable` | Enable web-ui backtrace. |
| `diagnose web-ui backtrace httpsd <error\|<pid>>` | List all httpsd backtrace log. |
| `diagnose web-ui backtrace status` | Status of web-ui backtrace. |
| `diagnose web-ui cache` | Enable/disable caching of static resources. |
| `diagnose web-ui cache disable` | Disable caching of static resources. |
| `diagnose web-ui cache enable` | Enable caching of static resources. |
| `diagnose web-ui local-process-guard` | Enable/disable the REST API local process guard. |
| `diagnose web-ui local-process-guard disable` | Disable the REST API local process guard. |
| `diagnose web-ui local-process-guard enable` | Enable the REST API local process guard. |
| `diagnose web-ui local-process-guard status` | View the status of the REST API local process guard. |
| `diagnose web-ui localization` | Enable/disable language localization. |
| `diagnose web-ui localization disable` | Disable language localization. |
| `diagnose web-ui localization enable` | Enable language localization. |

## diagnose wireless-controller

| Syntax | Description |
|---|---|
| `diagnose wireless-controller wlac <-c\|-d\|-k\|-h> <value1> <value2> <value3> <value4> <value5>` | WLAN AC. |
| `diagnose wireless-controller wlac_hlp <-c\|-h> <value1> <value2> <value3>` | WLAN AC HELPER. |
| `diagnose wireless-controller wlsta <cmd\|-h> <value1> <value2> <value3>` | WLAN STA. |
| `diagnose wireless-controller wlwtp <-c\|-k\|-h> <value1> <value2> <value3>` | WLAN WTP. |

## diagnose wpa

| Syntax | Description |
|---|---|
| `diagnose wpa wpad <subcmd> <value1> <value2> <value3> <value4> <value5>` | wpad diagnostics. |
| `diagnose wpa wpas <subcmd>` | wpas diagnostics. |
