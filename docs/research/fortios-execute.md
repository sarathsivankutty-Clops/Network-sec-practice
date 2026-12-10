# FortiOS 8.0.3 `execute` commands

691 commands in 134 groups, extracted by script from the official CLI Reference: <https://fortinetweb.s3.amazonaws.com/docs.fortinet.com/v2/attachments/618862e1-3462-11f1-b31d-02356ffb40d9/FortiOS-8.0.3-CLI_Reference.pdf>.
The reference gives syntax and a short description. It gives no sample output.

## Groups

- `execute api-user`: 1
- `execute auto-script`: 8
- `execute auto-upgrade`: 4
- `execute azure`: 4
- `execute backup`: 39
- `execute batch`: 4
- `execute ble`: 20
- `execute bypass-mode`: 2
- `execute cellular-modem`: 14
- `execute central-mgmt`: 4
- `execute cfg`: 2
- `execute clear`: 1
- `execute clear-admin-password-history`: 1
- `execute clear-user-password-history`: 1
- `execute cli`: 2
- `execute cloud-service`: 3
- `execute config-transaction`: 4
- `execute cpu`: 2
- `execute date`: 1
- `execute device-upgrade`: 2
- `execute dhcp`: 1
- `execute dhcp6`: 2
- `execute digital-io`: 3
- `execute disconnect-admin-session`: 1
- `execute disk`: 8
- `execute ecnt-dsl`: 2
- `execute enter`: 1
- `execute erase-disk`: 1
- `execute ethernet`: 9
- `execute export`: 45
- `execute extender`: 15
- `execute fabric-vpn`: 2
- `execute factoryreset`: 1
- `execute factoryreset2`: 1
- `execute factoryreset-for-central-management`: 1
- `execute fctems`: 3
- `execute federated-upgrade`: 7
- `execute fips`: 2
- `execute firewall`: 2
- `execute formatlogdisk`: 1
- `execute forticarrier-license`: 1
- `execute forticloud-sandbox`: 2
- `execute fortiguard-log`: 3
- `execute fortiguard-message`: 3
- `execute fortimanager`: 2
- `execute fortitoken`: 6
- `execute fortitoken-cloud`: 8
- `execute fortitoken-mobile`: 5
- `execute fsso`: 1
- `execute gen-token`: 1
- `execute ha`: 9
- `execute hscalefw-license`: 1
- `execute interface`: 3
- `execute interface-map`: 4
- `execute internet-service`: 1
- `execute internet-service4`: 1
- `execute internet-service6`: 1
- `execute ipam`: 1
- `execute iscsi`: 3
- `execute kmip`: 4
- `execute log`: 34
- `execute lte-modem`: 29
- `execute mem`: 1
- `execute modem`: 3
- `execute mqtt`: 1
- `execute mrouter`: 6
- `execute mrouter6`: 3
- `execute nsx`: 3
- `execute obm-console`: 1
- `execute oqs`: 1
- `execute ping`: 1
- `execute ping6`: 1
- `execute ping6-options`: 12
- `execute ping-options`: 15
- `execute policy-packet-capture`: 1
- `execute private-encryption-key`: 2
- `execute reboot`: 1
- `execute replace-device`: 2
- `execute report`: 4
- `execute report-config`: 1
- `execute restore`: 36
- `execute revision`: 4
- `execute router`: 12
- `execute sdn`: 2
- `execute sdn-vpn`: 2
- `execute send-fds-statistics`: 1
- `execute send-fmg-list`: 1
- `execute sensor`: 2
- `execute set`: 29
- `execute set-next-reboot`: 2
- `execute speed-test`: 1
- `execute speed-test-custom`: 1
- `execute speed-test-legacy`: 1
- `execute speed-test-options`: 11
- `execute speed-test-server`: 2
- `execute ssh`: 1
- `execute ssh6`: 1
- `execute ssh6-options`: 4
- `execute ssh-options`: 4
- `execute ssh-regen-keys`: 1
- `execute switch-controller`: 44
- `execute sync-IPSec`: 1
- `execute sync-session`: 1
- `execute system`: 2
- `execute tac`: 1
- `execute telnet`: 1
- `execute telnet-options`: 3
- `execute test`: 1
- `execute time`: 1
- `execute traceroute`: 1
- `execute traceroute-options`: 7
- `execute tracert6`: 1
- `execute update-av`: 1
- `execute update-eip`: 1
- `execute update-external-resource`: 1
- `execute update-ffdb-on-demand`: 1
- `execute update-geo-ip`: 1
- `execute update-ips`: 1
- `execute update-now`: 1
- `execute update-sata-firmware`: 1
- `execute update-src-vis`: 1
- `execute upd-vd-license`: 1
- `execute upload`: 8
- `execute usb-device`: 3
- `execute usb-disk`: 4
- `execute vin`: 1
- `execute vm-license`: 1
- `execute vm-license-options`: 8
- `execute voice-controller`: 6
- `execute vpn`: 30
- `execute wake-on-lan`: 1
- `execute webcache`: 3
- `execute webfilter`: 1
- `execute wireless-controller`: 24

## execute api-user

| Syntax | Description |
|---|---|
| `execute api-user generate-key <name> <expiry>` | Generate key for API users. |

## execute auto-script

| Syntax | Description |
|---|---|
| `execute auto-script backup ftp <name> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Backup output file to FTP sever. |
| `execute auto-script backup tftp <name> <tftp server>` | Backup output file to TFTP sever. |
| `execute auto-script delete <name>` | Delete output of executed scripts. |
| `execute auto-script result <name>` | Display output of executed scripts. |
| `execute auto-script start <name>` | Start script. |
| `execute auto-script status` | List of scripts currently running or executed. |
| `execute auto-script stop <name>` | Stop script. |
| `execute auto-script stopall` | Stop all scripts currently running. |

## execute auto-upgrade

| Syntax | Description |
|---|---|
| `execute auto-upgrade check-for-new-image` | Manually trigger an auto-upgrade's new image check. |
| `execute auto-upgrade delay-installation` | Delay auto-upgrade's current image installation by a week. |
| `execute auto-upgrade hasten-installation` | Immediately trigger the scheduled image installation in auto-upgrade, ignoring system configurations. |
| `execute auto-upgrade status` | Display the current status of auto-upgrade. |

## execute azure

| Syntax | Description |
|---|---|
| `execute azure vwan-payg-billing status` | Display vwan payg billing status. |
| `execute azure vwan-payg-billing usage` | Display all usage events that have been posted. |
| `execute azure vwan-slb pull` | Pull the Azure vWAN SLB online setting to local cmdb. |
| `execute azure vwan-slb show` | Display the Azure vWAN SLB online setting. |

## execute backup

| Syntax | Description |
|---|---|
| `execute backup config flash <comment>` | Backup config file to flash. |
| `execute backup config ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |
| `execute backup config management-station <comment>` | Backup config file to management station. |
| `execute backup config scp <string> <scp server>[:scp port] <user> <passwd> <Enter>\|<passwd>` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |
| `execute backup config sftp <string> <sftp server>[:sftp port] <user> <passwd> <Enter>\|<passwd>` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |
| `execute backup config tftp <string> <tftp server> <Enter>\|<passwd>` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |
| `execute backup config usb <string> <Enter>\|<passwd>` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |
| `execute backup config usb-mode <Enter>\|<passwd>` | Backup config file for USB mode. |
| `execute backup disk alllogs ftp <ftp server>[:ftp port] <Enter>\|<user> <passwd> <Enter>\|<string>` | Backup all log files to FTP server. |
| `execute backup disk alllogs tftp <tftp server>` | Backup all log file(s) to TFTP server. |
| `execute backup disk alllogs usb <Enter>\|<string>` | Backup all log files to USB. |
| `execute backup disk ipsarchives ftp <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Backup IPS archive file(s) to FTP server. |
| `execute backup disk ipsarchives tftp <tftp server>` | Backup IPS archive file(s) to TFTP server. |
| `execute backup disk ipsarchives usb <Enter>\|<string>` | Backup IPS archive file(s) to USB. |
| `execute backup disk log ftp <ftp server>[:ftp port] <user> <passwd> <string> <Enter>\|<string>` | Backup specific log file(s) to FTP server. |
| `execute backup disk log usb <string> <Enter>\|<string>` | Backup specific log file(s) to USB. |
| `execute backup full-config ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |
| `execute backup full-config sftp <string> <sftp server>[:sftp port] <user> <passwd>` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |
| `execute backup full-config tftp <string> <tftp server> <Enter>\|<passwd>` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |
| `execute backup full-config usb <string> <Enter>\|<passwd>` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |
| `execute backup full-config usb-mode <Enter>\|<passwd>` | Backup full config file for USB mode. |
| `execute backup ipsuserdefsig ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Backup user defined IPS signatures to FTP server. |
| `execute backup ipsuserdefsig tftp <string> <tftp server>` | Backup user defined IPS signatures to TFTP server. |
| `execute backup memory alllogs ftp <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Backup all log files to FTP server. |
| `execute backup memory alllogs tftp <tftp server>` | Backup all log file(s) to TFTP server. |
| `execute backup memory log ftp <ftp server>[:ftp port] <user> <passwd> <string>` | Backup specific log file(s) to FTP server. |
| `execute backup memory log tftp <tftp server> <string>` | Backup specific log file(s) to TFTP server. |
| `execute backup obfuscated-config ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |
| `execute backup obfuscated-config management-station <comment>` | Backup obfuscated config file to management station. |
| `execute backup obfuscated-config sftp <string> <sftp server>[:sftp port] <user> <passwd>` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |
| `execute backup obfuscated-config tftp <string> <tftp server> <Enter>\|<passwd>` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |
| `execute backup obfuscated-config usb <string> <Enter>\|<passwd>` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |
| `execute backup obfuscated-full-config sftp <string> <sftp server>[:sftp port] <user> <passwd>` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |
| `execute backup obfuscated-full-config tftp <string> <tftp server> <Enter>\|<passwd>` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |
| `execute backup obfuscated-full-config usb <string> <Enter>\|<passwd>` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |
| `execute backup obfuscated-yaml-config ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |
| `execute backup obfuscated-yaml-config tftp <string> <tftp server> <Enter>\|<passwd>` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |
| `execute backup yaml-config ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |
| `execute backup yaml-config tftp <string> <tftp server> <Enter>\|<passwd>` | This command was removed in version 8.0.1 and is no longer supported. It is documented here for reference for earlier versions. This command |

## execute batch

| Syntax | Description |
|---|---|
| `execute batch end` | Batch mode end. |
| `execute batch lastlog` | Read the result of last batch commands. |
| `execute batch start` | Batch mode start. |
| `execute batch status` | Batch mode status. |

## execute ble

| Syntax | Description |
|---|---|
| `execute ble check_default` | Check If Factory Reset State. |
| `execute ble check_password` | Check If Pasword set. |
| `execute ble check_registration` | Check device FortiCare registeratin status. |
| `execute ble check_tp` | Check If Unit is in Transparent Mode. |
| `execute ble check_upgrade <patch>` | Check If Upgrade Available. |
| `execute ble dhcp <interface>` | Interface External DHCP client mode. |
| `execute ble hostname <name>` | Get or Set System Hostname. |
| `execute ble image <patch>` | Download image list. |
| `execute ble interface` | List Management Interfaces. |
| `execute ble ip <interface>` | Get Interface IP Address. |
| `execute ble matrix <patch>` | Download Upgrade Matrix. |
| `execute ble ping <ip>` | Ping IP Address or Domain Name. |
| `execute ble pppoe <interface> <username> <password>` | Interface Static Setting. |
| `execute ble register <email> <password> <reseller-id> <reseller>` | Register FortiGate. |
| `execute ble serial` | Get System Serial Number. |
| `execute ble shutdown` | Shutdown Bluetooth. |
| `execute ble static <interface> <class_ip> <net_netmask> <gateway_ip>` | Interface Static Setting. |
| `execute ble type` | Get Device Type. |
| `execute ble upgrade <version>` | Upgrade Firmware. |
| `execute ble version` | Get OS Version. |

## execute bypass-mode

| Syntax | Description |
|---|---|
| `execute bypass-mode disable <index>` | disable bypass |
| `execute bypass-mode enable <index>` | enable bypass |

## execute cellular-modem

| Syntax | Description |
|---|---|
| `execute cellular-modem carrier-config list < 1 \| 2 \| all>` | List all carrier config for modem. |
| `execute cellular-modem carrier-config switch <carrier config index> < 1 \| 2 >` | Perform carrier config switch for modem. |
| `execute cellular-modem cold-reboot < 1 \| 2 >` | Cold reboot cellular modem. |
| `execute cellular-modem esim profile delete <profile index>` | Delete the eSIM profile for modem. |
| `execute cellular-modem esim profile disable <profile index>` | Disable the eSIM profile for modem. |
| `execute cellular-modem esim profile download <activation code>` | Download the eSIM profile for modem. |
| `execute cellular-modem esim profile enable <profile index>` | Enable the downloaded eSIM profile for modem. |
| `execute cellular-modem esim profile list` | List all downloaded eSIM profiles for modem. |
| `execute cellular-modem esim profile nickname <profile index> <nick name>` | Set a nickname to the downloaded eSIM profile for modem. |
| `execute cellular-modem firmware-upgrade ftp <string> <ftp server>[:ftp port] <Enter>\|<user>` | Load image from FTP server. |
| `execute cellular-modem firmware-upgrade tftp <string> <tftp server> < 1 \| 2 \| all>` | Restore image from TFTP server. |
| `execute cellular-modem firmware-upgrade usb <string> < 1 \| 2 \| all>` | Restore image from USB disk. |
| `execute cellular-modem reboot < 1 \| 2 >` | Warm reboot cellular modem. |
| `execute cellular-modem sim-switch` | Perform SIM switch for modem. |

## execute central-mgmt

| Syntax | Description |
|---|---|
| `execute central-mgmt register-device <fmg-serial-no> <fmg-register-password>` | Register device to FortiManager from unregistered device list. |
| `execute central-mgmt register-device-by-address <fmg-address> <fmg-access-token> <proxy>` | Register device to FortiManager with token |
| `execute central-mgmt set-mgmt-id <management id>` | Management ID of Central Management Service. |
| `execute central-mgmt unregister-device <fmg-serial-no>` | Remove device from its manager's device list. |

## execute cfg

| Syntax | Description |
|---|---|
| `execute cfg reload` | Reboot to reload the configs. |
| `execute cfg save` | Save configs. |

## execute clear

| Syntax | Description |
|---|---|
| `execute clear system arp table` | Clear system ARP table. |

## execute clear-admin-password-history

| Syntax | Description |
|---|---|
| `execute clear-admin-password-history <admin user>` | Clear admin user password history. |

## execute clear-user-password-history

| Syntax | Description |
|---|---|
| `execute clear-user-password-history <auth user>` | Clear auth user password history. |

## execute cli

| Syntax | Description |
|---|---|
| `execute cli check-template-status` | Check SCP script template running status. |
| `execute cli status-msg-only <enable/disable>` | CLI standardized error output. |

## execute cloud-service

| Syntax | Description |
|---|---|
| `execute cloud-service gen-jwt-as-token <string>` | Generate a JSON Web Token from config to be used as bearer token. |
| `execute cloud-service list <string>` | List cloud service information. |
| `execute cloud-service manual-gen-jwt-as-token <string>` | Manually generate a JSON Web Token to be used as bearer token. |

## execute config-transaction

| Syntax | Description |
|---|---|
| `execute config-transaction abort` | Abort configuration transaction. |
| `execute config-transaction commit` | Commit configuration transaction. |
| `execute config-transaction resume <integer>` | Resume configuration transaction. |
| `execute config-transaction start <integer>` | Start configuration transaction. |

## execute cpu

| Syntax | Description |
|---|---|
| `execute cpu add <number>` | Activate new CPU. |
| `execute cpu show` | Show CPU number. |

## execute date

| Syntax | Description |
|---|---|
| `execute date <yyyy-mm-dd>` | System date. |

## execute device-upgrade

| Syntax | Description |
|---|---|
| `execute device-upgrade cancel <serial>` | Cancel a Fortinet device's upgrade by removing it from the upgrade table. |
| `execute device-upgrade immediate <device-type> <serial> <major> <minor> <patch>` | Configure a Fortinet device to upgrade immediately. |

## execute dhcp

| Syntax | Description |
|---|---|
| `execute dhcp lease-clear <all>` | Clear all DHCP leases. |

## execute dhcp6

| Syntax | Description |
|---|---|
| `execute dhcp6 lease-clear <all>` | Clear all DHCPv6 leases. |
| `execute dhcp6 lease-list <interface>` | List all DHCPv6 leases. |

## execute digital-io

| Syntax | Description |
|---|---|
| `execute digital-io set-output alternating` | alternates between "default" and "opposite" |
| `execute digital-io set-output default` | NC_COM=closed & NO_COM=open |
| `execute digital-io set-output opposite` | NC_COM=open & NO_COM=closed |

## execute disconnect-admin-session

| Syntax | Description |
|---|---|
| `execute disconnect-admin-session <integer>` | Disconnect logged-in admin user. |

## execute disk

| Syntax | Description |
|---|---|
| `execute disk format` | Format a partition. |
| `execute disk list` | List disk devices and partitions. |
| `execute disk raid disable` | disable RAID |
| `execute disk raid enable <RAID level>` | enable RAID |
| `execute disk raid rebuild` | rebuild RAID |
| `execute disk raid rebuild-level <RAID level>` | rebuild RAID with new level |
| `execute disk raid status` | show RAID status |
| `execute disk scan` | Scan a partition and fix errors. |

## execute ecnt-dsl

| Syntax | Description |
|---|---|
| `execute ecnt-dsl update` | Update ECNT Firmware |
| `execute ecnt-dsl upload <url> <file>` | upload file |

## execute enter

| Syntax | Description |
|---|---|
| `execute enter <name>` | Select virtual domain. |

## execute erase-disk

| Syntax | Description |
|---|---|
| `execute erase-disk` | Erase a disk. |

## execute ethernet

| Syntax | Description |
|---|---|
| `execute ethernet ping <interface> <level> <count> <mac>` | ethernet ping. |
| `execute ethernet ping-option cos <cos>` | <0 - 7> |
| `execute ethernet ping-option sender_ID <sender_ID>` | <None \| Hostname> |
| `execute ethernet ping-option view-settings` | View the current options of ping. |
| `execute ethernet traceroute <interface> <level> <mac>` | ethernet traceroute. |
| `execute ethernet traceroute-option cos <cos>` | <0 - 7> |
| `execute ethernet traceroute-option sender_ID <sender_ID>` | <None \| Hostname> |
| `execute ethernet traceroute-option usefdbonly <usefdbonly>` | <enable \| disable> |
| `execute ethernet traceroute-option view-settings` | View the current options of traceroute. |

## execute export

| Syntax | Description |
|---|---|
| `execute export config full encrypted ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Backup full config file to FTP server. |
| `execute export config full encrypted scp <string> <scp server>[:scp port] <user> <passwd> <passwd>` | Backup full config file to SCP server. |
| `execute export config full encrypted sftp <string> <sftp server>[:sftp port] <user> <passwd>` | Backup full config file to SFTP server. |
| `execute export config full encrypted tftp <string> <tftp server> <passwd>` | Backup full config file to TFTP server. |
| `execute export config full encrypted usb <string> <passwd>` | Backup full config file to USB disk. |
| `execute export config full obfuscated ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Backup full config file to FTP server. |
| `execute export config full obfuscated scp <string> <scp server>[:scp port] <user> <passwd>` | Backup full config file to SCP server. |
| `execute export config full obfuscated sftp <string> <sftp server>[:sftp port] <user> <passwd>` | Backup full config file to SFTP server. |
| `execute export config full obfuscated tftp <string> <tftp server> <Enter>\|<passwd>` | Backup full config file to TFTP server. |
| `execute export config full obfuscated usb <string> <Enter>\|<passwd>` | Backup full config file to USB disk. |
| `execute export config full secrypt ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Backup full config file to FTP server. |
| `execute export config full secrypt scp <string> <scp server>[:scp port] <user> <passwd> <passwd>` | Backup full config file to SCP server. |
| `execute export config full secrypt sftp <string> <sftp server>[:sftp port] <user> <passwd>` | Backup full config file to SFTP server. |
| `execute export config full secrypt tftp <string> <tftp server> <passwd>` | Backup full config file to TFTP server. |
| `execute export config full secrypt usb <string> <passwd>` | Backup full config file to USB disk. |
| `execute export config standard encrypted ftp <string> <ftp server>[:ftp port] <Enter>\|<user>` | Backup config file to FTP server. |
| `execute export config standard encrypted scp <string> <scp server>[:scp port] <user> <passwd>` | Backup config file to SCP server. |
| `execute export config standard encrypted sftp <string> <sftp server>[:sftp port] <user> <passwd>` | Backup config file to SFTP server. |
| `execute export config standard encrypted tftp <string> <tftp server> <passwd>` | Backup config file to TFTP server. |
| `execute export config standard encrypted usb <string> <passwd>` | Backup config file to USB disk. |
| `execute export config standard obfuscated ftp <string> <ftp server>[:ftp port] <Enter>\|<user>` | Backup config file to FTP server. |
| `execute export config standard obfuscated scp <string> <scp server>[:scp port] <user> <passwd>` | Backup config file to SCP server. |
| `execute export config standard obfuscated sftp <string> <sftp server>[:sftp port] <user> <passwd>` | Backup config file to SFTP server. |
| `execute export config standard obfuscated tftp <string> <tftp server> <Enter>\|<passwd>` | Backup config file to TFTP server. |
| `execute export config standard obfuscated usb <string> <Enter>\|<passwd>` | Backup config file to USB disk. |
| `execute export config standard secrypt ftp <string> <ftp server>[:ftp port] <Enter>\|<user>` | Backup config file to FTP server. |
| `execute export config standard secrypt scp <string> <scp server>[:scp port] <user> <passwd>` | Backup config file to SCP server. |
| `execute export config standard secrypt sftp <string> <sftp server>[:sftp port] <user> <passwd>` | Backup config file to SFTP server. |
| `execute export config standard secrypt tftp <string> <tftp server> <passwd>` | Backup config file to TFTP server. |
| `execute export config standard secrypt usb <string> <passwd>` | Backup config file to USB disk. |
| `execute export config yaml encrypted ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Backup YAML config file to FTP server. |
| `execute export config yaml encrypted scp <string> <scp server>[:scp port] <user> <passwd> <passwd>` | Backup YAML config file to SCP server. |
| `execute export config yaml encrypted sftp <string> <sftp server>[:sftp port] <user> <passwd>` | Backup YAML config file to SFTP server. |
| `execute export config yaml encrypted tftp <string> <tftp server> <passwd>` | Backup YAML config file to TFTP server. |
| `execute export config yaml encrypted usb <string> <passwd>` | Backup YAML config file to USB disk. |
| `execute export config yaml obfuscated ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Backup YAML config file to FTP server. |
| `execute export config yaml obfuscated scp <string> <scp server>[:scp port] <user> <passwd>` | Backup YAML config file to SCP server. |
| `execute export config yaml obfuscated sftp <string> <sftp server>[:sftp port] <user> <passwd>` | Backup YAML config file to SFTP server. |
| `execute export config yaml obfuscated tftp <string> <tftp server> <Enter>\|<passwd>` | Backup YAML config file to TFTP server. |
| `execute export config yaml obfuscated usb <string> <Enter>\|<passwd>` | Backup YAML config file to USB disk. |
| `execute export config yaml secrypt ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Backup YAML config file to FTP server. |
| `execute export config yaml secrypt scp <string> <scp server>[:scp port] <user> <passwd> <passwd>` | Backup YAML config file to SCP server. |
| `execute export config yaml secrypt sftp <string> <sftp server>[:sftp port] <user> <passwd>` | Backup YAML config file to SFTP server. |
| `execute export config yaml secrypt tftp <string> <tftp server> <passwd>` | Backup YAML config file to TFTP server. |
| `execute export config yaml secrypt usb <string> <passwd>` | Backup YAML config file to USB disk. |

## execute extender

| Syntax | Description |
|---|---|
| `execute extender delete-fortiextender-image` | Delete FortiExtender images. |
| `execute extender install-forticloud-mdm-package <filename> <sn>` | Install FortiExtender modem package from Cloud. |
| `execute extender install-forticloud-os-image <filename> <sn>` | Install FortiExtender OS image from Cloud. |
| `execute extender list-fortiextender-image` | List FortiExtender images. |
| `execute extender lte-carrier add <SN> <string> [<string>]` | Add a LTE carrier with string. |
| `execute extender lte-carrier del <SN> <string>` | Delete a LTE carrier with string. |
| `execute extender lte-simmap add <SN> <string> <string>` | Add a carrier based on MCC/MNC. |
| `execute extender lte-simmap del <SN> <string> <string>` | Delete a LTE carrier with string. |
| `execute extender push-fortiextender-image <vdom> <sn> <filename>` | Push FortiExtender image to a managed FortiExtender. |
| `execute extender push-fortiextender-stage-image <vdom> <sn> <filename>` | Push FortiExtender stage image to a managed FortiExtender. |
| `execute extender query-forticloud-mdmpkg-image <all>\|<filename> <sn>` | Query FortiExtender modem packages on Cloud. |
| `execute extender query-forticloud-os-image <all>\|<filename> <sn>` | Query FortiExtender OS images on Cloud. |
| `execute extender reset-fortiextender <all>\|<SN>` | Restart managed FortiExtender. |
| `execute extender restart-fortiextender-daemon` | Restart ForExtender AC daemon. |
| `execute extender upload-fortiextender-image tftp <string> <tftp server>` | Upload FortiExtender image from TFTP server. |

## execute fabric-vpn

| Syntax | Description |
|---|---|
| `execute fabric-vpn flush-setup` | Remove fabric VPN settings. |
| `execute fabric-vpn update-setup` | Update fabric VPN setup. |

## execute factoryreset

| Syntax | Description |
|---|---|
| `execute factoryreset <keepvmlicense>` | Reset to factory default now. |

## execute factoryreset2

| Syntax | Description |
|---|---|
| `execute factoryreset2 <keepvmlicense>` | Reset to factory default except system.global.vdom-mode/system.global.long-vdom- name/VDOMS/system.virtual-switch/system.interface/system.se |

## execute factoryreset-for-central-management

| Syntax | Description |
|---|---|
| `execute factoryreset-for-central-management <keepvmlicense>` | Reset to factory default except system.central-management.serial-number/system.central-management.fmg. |

## execute fctems

| Syntax | Description |
|---|---|
| `execute fctems is-verified <fctems>` | Check if Configured EMS server has a verified certificate. |
| `execute fctems unverify <fctems>` | Unverify FortiClient EMS server. |
| `execute fctems verify <fctems>` | Verify FortiClient EMS server. |

## execute federated-upgrade

| Syntax | Description |
|---|---|
| `execute federated-upgrade cancel` | Cancel the currently configured upgrade. |
| `execute federated-upgrade initialize` | Set up a federated upgrade. |
| `execute federated-upgrade quick-fortigate-upgrade <major> <minor> <patch> <delay-minutes> <max-` | Set up a 15 minute immediate mode upgrade for all FortiGates in the CSF tree. |
| `execute federated-upgrade quick-full-upgrade <major> <minor> <patch> <delay-minutes> <max-minutes>` | Set up a 15 minute immediate mode upgrade for all CSF devices. |
| `execute federated-upgrade restart` | Restart the currently configured federated upgrade. |
| `execute federated-upgrade safe-cancel` | Cancel the currently configured upgrade via the safe cancel API. Only cancels user-created upgrades. |
| `execute federated-upgrade status` | Show the current status of federated upgrade. |

## execute fips

| Syntax | Description |
|---|---|
| `execute fips tftp-drbg-entropy-source <ip> <dir> <number>` | tftp files and generate drbg entropy source samples |
| `execute fips tftp-test-vectors <ip> <dir> <file name>` | tftp files and generate test vector results |

## execute firewall

| Syntax | Description |
|---|---|
| `execute firewall ssh generate local-ca <string>` | Generate the default ssh local key. |
| `execute firewall ssh generate local-key <string>` | Generate the default ssh local key. |

## execute formatlogdisk

| Syntax | Description |
|---|---|
| `execute formatlogdisk <encrypt>` | Format log disk. |

## execute forticarrier-license

| Syntax | Description |
|---|---|
| `execute forticarrier-license <activation-code>` | forticarrier-license |

## execute forticloud-sandbox

| Syntax | Description |
|---|---|
| `execute forticloud-sandbox region` | Get FortiCloud sandbox region. |
| `execute forticloud-sandbox update` | Update FortiCloud sandbox contract. |

## execute fortiguard-log

| Syntax | Description |
|---|---|
| `execute fortiguard-log certificate-activation <code>` | Activate FortiCloud certification. |
| `execute fortiguard-log migration <password>` | Migrate standalone FortiGate Cloud account to FortiCloud. |
| `execute fortiguard-log update` | Update FortiCloud Contract. |

## execute fortiguard-message

| Syntax | Description |
|---|---|
| `execute fortiguard-message add <activation code>` | Add FortiGuard Message Service activation code. |
| `execute fortiguard-message info` | Show info about FortiGuard Message Service. |
| `execute fortiguard-message update` | Force to update FortiGuard Message Service. |

## execute fortimanager

| Syntax | Description |
|---|---|
| `execute fortimanager fetch` | Fetch and verify the FortiManager certificate |
| `execute fortimanager register <ip>` | Register Fortigate to Fortimanager |

## execute fortitoken

| Syntax | Description |
|---|---|
| `execute fortitoken activate <id>` | Activate FortiToken(s) with FortiGuard. |
| `execute fortitoken import ftp <file name> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Import FortiToken seeds file from FTP server. |
| `execute fortitoken import tftp <file name> <tftp server>` | Import FortiToken seeds file from TFTP server. |
| `execute fortitoken import usb <file name>` | Import FortiToken seeds file from USB drive. |
| `execute fortitoken import-sn-file <FTK_200 Serial Number>` | Import FTK_200 serial number from FortiCare. |
| `execute fortitoken sync <id> <code> <next code>` | Synchronize FortiToken by adjusting for drift of internal clock. |

## execute fortitoken-cloud

| Syntax | Description |
|---|---|
| `execute fortitoken-cloud migrate-ftm <license number> <vdom>` | Migrate FortiToken service to FortiToken Cloud. |
| `execute fortitoken-cloud new <user name> <user type> <vdom>` | Send new activation code for a user. |
| `execute fortitoken-cloud region-info` | Show regional service information. |
| `execute fortitoken-cloud region-reset` | Reset regional service to none. |
| `execute fortitoken-cloud show` | Show service status of this FortiGate. |
| `execute fortitoken-cloud sync <user type>` | Synchronize users to FortiToken Cloud. |
| `execute fortitoken-cloud trial` | Activate free license. |
| `execute fortitoken-cloud update` | Update VDOM list to FortiToken Cloud. |

## execute fortitoken-mobile

| Syntax | Description |
|---|---|
| `execute fortitoken-mobile import <code>` | Import a list of tokens from FortiGuard to the FortiGate unit. |
| `execute fortitoken-mobile poll` | Poll soft token states. |
| `execute fortitoken-mobile provision <sn>` | Provision a soft token. |
| `execute fortitoken-mobile renew <sn>` | Renew a locked mobile FortiToken. |
| `execute fortitoken-mobile update-regid` | Update the reg ID after a user re-install the FTM app on the mobile phone. |

## execute fsso

| Syntax | Description |
|---|---|
| `execute fsso refresh` | Refresh FSSO groups. |

## execute gen-token

| Syntax | Description |
|---|---|
| `execute gen-token <Type> <string> <Algorithm> <Expire>` | Generate bearer token. |

## execute ha

| Syntax | Description |
|---|---|
| `execute ha disconnect <string>` | Disconnect from HA cluster. |
| `execute ha failover set [integer]` | Set the given virtual cluster as secondary and trigger failover. Argument optional; if argument omitted, all virtual clusters are affected. |
| `execute ha failover status [integer]` | Display whether the given virtual cluster has been set as secondary for failover. Argument optional; if no argument given, display statuses  |
| `execute ha failover unset [integer]` | If the given virtual cluster has been set as secondary before, unset it so HA will use normal criteria to decide the primary. May trigger a  |
| `execute ha ignore-hardware-revision disable` | disable HA ignore hardware revision mode |
| `execute ha ignore-hardware-revision enable` | enable HA ignore hardware revision mode |
| `execute ha ignore-hardware-revision status` | display HA ignore hardware revision mode |
| `execute ha manage <string>` | HA cluster index. |
| `execute ha synchronize <string>` | HA synchronize commands. |

## execute hscalefw-license

| Syntax | Description |
|---|---|
| `execute hscalefw-license <activation-code>` | hscalefw-license |

## execute interface

| Syntax | Description |
|---|---|
| `execute interface dhcp6client-renew <interface>` | Renew DHCPv6 lease. |
| `execute interface dhcpclient-renew <interface>` | Renew DHCP lease. |
| `execute interface pppoe-reconnect <interface>` | Reconnect to PPPoE server. |

## execute interface-map

| Syntax | Description |
|---|---|
| `execute interface-map clear` | Remove all FortiOS interface name to MAC address mappings. |
| `execute interface-map set <intf> <mac>` | Map a FortiOS interface name to a permanent MAC address. |
| `execute interface-map show` | List all FortiOS interface name to MAC address mappings. |
| `execute interface-map unset <intf>` | Remove a FortiOS interface name to MAC address mapping. |

## execute internet-service

| Syntax | Description |
|---|---|
| `execute internet-service restore` | Restore Backup Internet Service DataBase. |

## execute internet-service4

| Syntax | Description |
|---|---|
| `execute internet-service4 refresh` | Refresh Internet Service Database(IPV4). |

## execute internet-service6

| Syntax | Description |
|---|---|
| `execute internet-service6 refresh` | Refresh Internet Service Database(IPV6). |

## execute ipam

| Syntax | Description |
|---|---|
| `execute ipam create-dhcp-server <interface>` | Create a DHCP server managed by IPAM. |

## execute iscsi

| Syntax | Description |
|---|---|
| `execute iscsi login <name>` | Login to iSCSI. |
| `execute iscsi logout <name>` | Logout from iSCSI. |
| `execute iscsi show <name>` | Show iSCSI info. |

## execute kmip

| Syntax | Description |
|---|---|
| `execute kmip create <kmip server> <algo> <keylen> <name>` | Create Symmetric key(s) in KMIP server |
| `execute kmip destroy <kmip server> <keyid>` | Destroy Symmetric key(s) in KMIP server |
| `execute kmip get` | Get Symmetric key(s) from KMIP server |
| `execute kmip locate <kmip server> <name>` | locate Symmetric key(s) in KMIP server |

## execute log

| Syntax | Description |
|---|---|
| `execute log backup ftp <filename> <ftp server>[:ftp port] <user> <passwd>` | Backup logs and report databases to remote FTP server. |
| `execute log backup local <path>` | Backup logs and report databases to local storage device. |
| `execute log backup tftp <filename> <tftp server>` | Backup logs and report databases to remote TFTP server. |
| `execute log chroot` | Drop/Gain CLI root privilege. |
| `execute log delete` | Delete local logs of one category. |
| `execute log delete-all` | Delete all local logs and recreate report database. |
| `execute log detail <category> <utmref>` | Display utm log entries for a particular traffic log. |
| `execute log display` | Display filtered log entries. |
| `execute log filter category <category>` | Category. |
| `execute log filter device <device>` | Device to get log from. |
| `execute log filter dump` | Dump current filter settings. |
| `execute log filter field <name> <argument 1> <argument 2> <argument 3> <argument 4> <argument 5>` | Filter by field. |
| `execute log filter free-style <expression>` | Filter by free-style expression. |
| `execute log filter ha-member <sn>` | HA member. |
| `execute log filter local-search-mode <mode>` | local log search mode |
| `execute log filter pre-fetch-pages <number>` | Number of pages to check in advance under on-demand log search mode. |
| `execute log filter reset <enter\|all\|field>` | Reset filter. |
| `execute log filter view-lines <number>` | Lines per view. |
| `execute log flush-cache` | Write disk log cache of current category to disk in compressed format. |
| `execute log flush-cache-all` | Write disk log cache of all categories to disk in compressed format. |
| `execute log fortianalyzer manual-failover` | Manually failover to use the other server. |
| `execute log fortianalyzer test-connectivity` | Query FortiAnalyzer connection status. |
| `execute log fortianalyzer-cloud test-connectivity` | Query FortiAnalyzer Cloud connection status. |
| `execute log fortianalyzer2 manual-failover` | Manually failover to use the other server. |
| `execute log fortianalyzer3 manual-failover` | Manually failover to use the other server. |
| `execute log fortiguard test-connectivity` | Query FortiGuard connection status. |
| `execute log list <category>` | List current and rolled log files info. |
| `execute log raw-backup ftp <remotedir> <ftp server>[:ftp port] <user> <passwd>` | Backup raw logs to remote FTP server. |
| `execute log raw-backup tftp <remotedir> <tftp server>` | Backup raw logs to remote TFTP server. |
| `execute log restore <path>` | Restore logs and report databases from local storage device. |
| `execute log roll` | Roll log files now. |
| `execute log shift-time <hours>` | Shift log time stamps. |
| `execute log upload` | Upload log and archives to FortiAnalyzer/FortiCloud. |
| `execute log upload-progress` | Check FortiCloud upload progress. |

## execute lte-modem

| Syntax | Description |
|---|---|
| `execute lte-modem cold-reboot` | Cold reboot LTE Modem. |
| `execute lte-modem get-modem-firmware ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Load image from FTP server. |
| `execute lte-modem get-modem-firmware tftp <string> <tftp server>` | Restore image from TFTP server. |
| `execute lte-modem get-modem-firmware usb <string>` | Restore image from USB disk. |
| `execute lte-modem get-pri-firmware ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Load image from FTP server. |
| `execute lte-modem get-pri-firmware management-station <string>` | Restore image from Management station. |
| `execute lte-modem get-pri-firmware tftp <string> <tftp server>` | Restore image from TFTP server. |
| `execute lte-modem get-pri-firmware usb <string>` | Restore image from USB disk. |
| `execute lte-modem PLMN-profile change-password <new password> <password confirm>` | Change PLMN-Profile Setting password. |
| `execute lte-modem PLMN-profile delete <(0-9)>` | Delete a PLMN profile. |
| `execute lte-modem PLMN-profile list` | List all the PLMN profiles in the Modem. |
| `execute lte-modem PLMN-profile lock` | Lock PLMN-Profile Setting. |
| `execute lte-modem PLMN-profile modify <(0-9)> <code>` | Create a PLMN profile. |
| `execute lte-modem PLMN-profile show-password` | Show current PLMN-Profile lock password. |
| `execute lte-modem PLMN-profile unlock <password>` | Unlock PLMN-Profile Setting. |
| `execute lte-modem power-off` | Power off LTE Modem. |
| `execute lte-modem power-on` | Power on LTE Modem. |
| `execute lte-modem purge-billing-data` | Purge all existing LTE Modem billing data. |
| `execute lte-modem reboot` | Warm reboot LTE Modem. |
| `execute lte-modem set-operation-mode <( 0, 1)>` | Set LTE Modem operation mode. |
| `execute lte-modem set-usb-mode <(0, 1)>` | Set LTE Modem USB speed mode. |
| `execute lte-modem sim-switch` | Perform sim switch to the other sim-slot. |
| `execute lte-modem start-upgrade` | Start LTE Modem firmware upgrade. |
| `execute lte-modem start-upgrade-remote` | Start LTE Modem firmware upgrade now via forticloud service |
| `execute lte-modem wireless-profile create <name> <profile type> <(0 - 4)> <name> <(0 - 3)>` | Create a wireless profile. |
| `execute lte-modem wireless-profile delete <(1-16)>` | Delete a wireless profile from the Modem. |
| `execute lte-modem wireless-profile list` | List all the wireless profiles in the Modem. |
| `execute lte-modem wireless-profile modify <(1-16)> <name> <profile type> <(0 - 4)> <name> <(0 -` | Modify a wireless profile. |
| `execute lte-modem wireless-profile test <(1-16)\|<Enter>>` | Test wireless profiles. |

## execute mem

| Syntax | Description |
|---|---|
| `execute mem add` | Online new memory blocks. |

## execute modem

| Syntax | Description |
|---|---|
| `execute modem dial` | Manually dial the MODEM. |
| `execute modem hangup` | Manually hang up the MODEM. |
| `execute modem trigger` | Trigger the MODEM if it is stuck. |

## execute mqtt

| Syntax | Description |
|---|---|
| `execute mqtt restart` | restart mqtt-broker. |

## execute mrouter

| Syntax | Description |
|---|---|
| `execute mrouter clear dense-routes <xxx.xxx.xxx.xxx>` | Clear PIM dense mode routes. |
| `execute mrouter clear igmp-group <xxx.xxx.xxx.xxx> <string>` | Clear all IGMP entries for one or all groups. |
| `execute mrouter clear multicast-routes <xxx.xxx.xxx.xxx>\|<0-511>` | Clear all PIM dense mode and sparse mode routes. |
| `execute mrouter clear sparse-mode-bsr <0-511>` | Clear PIM-SM RP sets learned from the BSR. |
| `execute mrouter clear sparse-routes <xxx.xxx.xxx.xxx>\|<0-511>` | Clear PIM sparse mode routes. |
| `execute mrouter clear statistics <xxx.xxx.xxx.xxx>\|<0-511>` | Clear PIM routing statistics. |

## execute mrouter6

| Syntax | Description |
|---|---|
| `execute mrouter6 clear mld group <X:X::X:X> <string>\|<0-511>` | Clear PIM6 MLD group cache entries. |
| `execute mrouter6 clear mld interface <string>` | Clear PIM6 MLD group cache entries by interface. |
| `execute mrouter6 clear mld vrf <0-511>` | Clear PIM6 MLD group cache entries by VRF. |

## execute nsx

| Syntax | Description |
|---|---|
| `execute nsx group delete <vdom> <filter>` | Delete NSX Security Groups. |
| `execute nsx group import <name> <vdom> <filter>` | Import NSX Security Groups. |
| `execute nsx group list <name> <filter>` | List NSX Security Groups. |

## execute obm-console

| Syntax | Description |
|---|---|
| `execute obm-console` | Start a serial console for out-of-band management (OBM) |

## execute oqs

| Syntax | Description |
|---|---|
| `execute oqs` | OQS command to see available PQC KEM algorithms and generate test data. |

## execute ping

| Syntax | Description |
|---|---|
| `execute ping <ip>` | PING command. |

## execute ping6

| Syntax | Description |
|---|---|
| `execute ping6` | PINGv6 command. |

## execute ping6-options

| Syntax | Description |
|---|---|
| `execute ping6-options adaptive-ping <string>` | Adaptive ping <enable\|disable>. |
| `execute ping6-options interface <string>` | Auto \| <outgoing interface>. |
| `execute ping6-options interval <integer>` | Integer value to specify seconds to wait between two pings. |
| `execute ping6-options repeat-count <string>` | Integer value to specify how many times to repeat PING. |
| `execute ping6-options reset` | Reset settings. |
| `execute ping6-options source6 <xxxx:xxxx:xxxx:xxxx:xxxx:xxxx:xxxx:xxxx>` | Auto \| <source interface IPv6>. |
| `execute ping6-options timeout <integer>` | Integer value to specify timeout in seconds. |
| `execute ping6-options tos <integer>` | IPv6 type-of-service (traffic class) value. |
| `execute ping6-options use-sdwan <string>` | Use SD-WAN rules to get output interface <yes \| no>. |
| `execute ping6-options validate-reply <string>` | Validate reply data <yes \| no>. |
| `execute ping6-options view-settings` | View the current settings for PING option. |
| `execute ping6-options vrf <interger>` | VRF ID. |

## execute ping-options

| Syntax | Description |
|---|---|
| `execute ping-options adaptive-ping <string>` | Adaptive ping <enable\|disable>. |
| `execute ping-options data-size <integer>` | Integer value to specify datagram size in bytes. |
| `execute ping-options df-bit <string>` | Set DF bit in IP header <yes \| no>. |
| `execute ping-options interface <string>` | Auto \| <outgoing interface>. |
| `execute ping-options interval <integer>` | Integer value to specify seconds between two pings. |
| `execute ping-options pattern <string>` | Hex format of pattern, e.g. 00ffaabb. |
| `execute ping-options repeat-count <integer>` | Integer value to specify how many times to repeat PING. |
| `execute ping-options reset` | Reset settings. |
| `execute ping-options source <xxx.xxx.xxx.xxx>` | Auto \| <source interface IP>. |
| `execute ping-options timeout <integer>` | Integer value to specify timeout in seconds. |
| `execute ping-options tos <string>` | IP type-of-service option. |
| `execute ping-options ttl <integer>` | Integer value to specify time-to-live. |
| `execute ping-options use-sdwan <string>` | Use SD-WAN rules to get output interface <yes \| no>. |
| `execute ping-options validate-reply <string>` | Validate reply data <yes \| no>. |
| `execute ping-options vrf <interger>` | VRF ID. |

## execute policy-packet-capture

| Syntax | Description |
|---|---|
| `execute policy-packet-capture delete-all` | Delete all captured packet. |

## execute private-encryption-key

| Syntax | Description |
|---|---|
| `execute private-encryption-key sample` | Generate base64 clear text and its HMAC signature encrypted by private key. |
| `execute private-encryption-key verify <string>` | Verify if the input base64 HMAC is encrypted by private key. |

## execute reboot

| Syntax | Description |
|---|---|
| `execute reboot <comment> <string>` | Reboot now. |

## execute replace-device

| Syntax | Description |
|---|---|
| `execute replace-device fortiap <fortiap-id>` | FortiAP. |
| `execute replace-device fortiswitch <fortiswitch-id>` | FortiSwitch. |

## execute report

| Syntax | Description |
|---|---|
| `execute report flush-cache` | Flush report caches |
| `execute report recreate-db` | Recreate the report database |
| `execute report run [layout name] [Start Time] [End Time]` | generate a report, only last 7-days data available |
| `execute report sandbox-status [status] [sha256]` | sending sandbox status for testing |

## execute report-config

| Syntax | Description |
|---|---|
| `execute report-config reset` | Reset report templates to the factory default |

## execute restore

| Syntax | Description |
|---|---|
| `execute restore av ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Restore antivirus database from FTP server. |
| `execute restore av tftp <string> <tftp server>` | Restore antivirus database from TFTP server. |
| `execute restore config dhcp <port> <Enter> \| <vlanid>` | Load config file via DHCP. |
| `execute restore config flash <revision>` | Load config file from flash to firewall. |
| `execute restore config ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Load config file from FTP server. |
| `execute restore config management-station script <revision>` | Load script config file from management station to firewall. |
| `execute restore config management-station template <revision>` | Load template config file from management station to firewall. |
| `execute restore config scp <string> <scp server>[:scp port] <user> <passwd> <Enter>\|<passwd>` | Restore config file from a SCP server. |
| `execute restore config tftp <string> <tftp server> <Enter>\|<passwd>` | Load config file from TFTP server to firewall. |
| `execute restore config usb <string> <Enter>\|<passwd>` | Load config file from USB disk to firewall. |
| `execute restore image flash <revision>` | Restore image from flash. |
| `execute restore image ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Load image from FTP server. |
| `execute restore image management-station <string>` | Restore image from Management station. |
| `execute restore image scp <string> <scp server>[:scp port] <user> <passwd>` | Restore system image from a SCP server. |
| `execute restore image tftp <string> <tftp address>` | Restore image from TFTP server. |
| `execute restore image url <string> <Enter>\|<cert_name>` | Restore image from URL with HTTP/HTTPS protocols. |
| `execute restore image usb <string>` | Restore image from USB disk. |
| `execute restore ips ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Restore IPS database from FTP server. |
| `execute restore ips tftp <string> <tftp server>` | Restore IPS database from TFTP server. |
| `execute restore ipsuserdefsig ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Restore user-defined ips signatures file from FTP server. |
| `execute restore ipsuserdefsig tftp <string> <tftp server>` | Restore user defined IPS signatures file from TFTP server. |
| `execute restore manual-license ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Restore Manual License from FTP server. |
| `execute restore manual-license scp <string> <scp server>[:scp port] <user> <passwd>` | Restore Manual License from SCP server. |
| `execute restore manual-license tftp <string> <tftp server>` | Restore Manual License from TFTP server. |
| `execute restore other-objects ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Restore other FortiGuard packages from FTP server. Current support: Internet-service Database Apps/Maps, URL Allow List, DLP signatures and  |
| `execute restore other-objects tftp <string> <tftp server>` | Restore other FortiGuard packages from TFTP server. Current support: Internet-service Database Apps/Maps, URL Allow List, DLP signatures and |
| `execute restore script ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Load script from FTP server. |
| `execute restore script lastlog` | Read the result of last restored script. |
| `execute restore script scp <string> <ip> <user> <Enter>\|<passwd>` | Load script from SCP server to firewall. |
| `execute restore script tftp <string> <tftp server> <Enter>\|<passwd>` | Load script from TFTP server to firewall. |
| `execute restore secondary-image ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Load image from FTP server. |
| `execute restore secondary-image tftp <string> <tftp address>` | Restore image from TFTP server. |
| `execute restore secondary-image url <string> <Enter>\|<cert_name>` | Restore image from URL with HTTP/HTTPS protocols. |
| `execute restore secondary-image usb <string>` | Restore image from USB disk. |
| `execute restore vmlicense ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Restore VM license from FTP server. |
| `execute restore vmlicense tftp <string> <tftp server>` | restore VM license from tftp server |

## execute revision

| Syntax | Description |
|---|---|
| `execute revision delete config <revision> <rev_id>` | Delete config revision on local disk. |
| `execute revision delete image <revision> <rev_id>` | Delete image revision on local disk. |
| `execute revision list config` | List config revision on local disk. |
| `execute revision list image` | List image revision on local disk. |

## execute router

| Syntax | Description |
|---|---|
| `execute router clear bfd session <xxx.xxx.xxx.xxx>` | Clear BFD session. |
| `execute router clear bgp all` | Clear all BGP peers. |
| `execute router clear bgp as` | Clear BGP peer by AS number. |
| `execute router clear bgp dampening` | Clear route flap dampening information. |
| `execute router clear bgp external` | Clear all external peers. |
| `execute router clear bgp flap-statistics` | Clear route flap statistics. |
| `execute router clear bgp group` | Clear BGP peer by group. |
| `execute router clear bgp ip` | Clear BGP peer by IP address. |
| `execute router clear bgp ipv6` | Clear BGP peer by IPv6 address. |
| `execute router clear ospf process` | Clear and restart OSPF router. |
| `execute router clear ospf6 process` | Clear and restart OSPF6 router. |
| `execute router restart` | Restart routing software. |

## execute sdn

| Syntax | Description |
|---|---|
| `execute sdn tag add nsx <name> <ip-addr> <tagname> <0/1>` | NSX tag VM. |
| `execute sdn tag remove nsx <name> <ip-addr> <tagname> <0/1>` | NSX remove VM from tag. |

## execute sdn-vpn

| Syntax | Description |
|---|---|
| `execute sdn-vpn discover aws-tgw <name>` | Discover AWS virtual private gateways. |
| `execute sdn-vpn discover aws-vgw <name>` | Discover AWS virtual private gateways. |

## execute send-fds-statistics

| Syntax | Description |
|---|---|
| `execute send-fds-statistics` | Send FortiGuard statistics. |

## execute send-fmg-list

| Syntax | Description |
|---|---|
| `execute send-fmg-list` | Send connected FortiManager list to FortiGuard. |

## execute sensor

| Syntax | Description |
|---|---|
| `execute sensor detail` | List detailed sensors and readings |
| `execute sensor list` | List sensors and readings |

## execute set

| Syntax | Description |
|---|---|
| `execute set system session filter clear all` | Clear session filter. |
| `execute set system session filter clear dport` | Clear destination port. |
| `execute set system session filter clear dst` | Clear destination IP. |
| `execute set system session filter clear duration` | Clear duration. |
| `execute set system session filter clear expire` | Clear expire. |
| `execute set system session filter clear policy` | Clear policy ID. |
| `execute set system session filter clear proto` | Clear protocol. |
| `execute set system session filter clear sport` | Clear source port. |
| `execute set system session filter clear src` | Clear source IP. |
| `execute set system session filter clear vd` | Clear virtual domain. |
| `execute set system session filter dport <xxxx>` | Destination port. |
| `execute set system session filter dst <xxx.xxx.xxx.xxx>` | Destination IP address. |
| `execute set system session filter duration <xxx>` | duration |
| `execute set system session filter expire <xxx>` | expire |
| `execute set system session filter list` | List system session filter. |
| `execute set system session filter negate dport` | Inverse destination port. |
| `execute set system session filter negate dst` | Inverse destination IP. |
| `execute set system session filter negate duration` | Inverse duration. |
| `execute set system session filter negate expire` | Inverse expire. |
| `execute set system session filter negate policy` | Inverse policy ID. |
| `execute set system session filter negate proto` | Inverse protocol. |
| `execute set system session filter negate sport` | Inverse source port. |
| `execute set system session filter negate src` | Inverse source IP. |
| `execute set system session filter negate vd` | Inverse virtual domain. |
| `execute set system session filter policy <xxx>` | Policy ID. |
| `execute set system session filter proto <xx>` | Protocol number. |
| `execute set system session filter sport <xxxx>` | Source port. |
| `execute set system session filter src <xxx.xxx.xxx.xxx>` | Source IP address. |
| `execute set system session filter vd <xxx>` | Index of virtual domain. -1 matches all. |

## execute set-next-reboot

| Syntax | Description |
|---|---|
| `execute set-next-reboot primary` | partition |
| `execute set-next-reboot secondary` | partition |

## execute speed-test

| Syntax | Description |
|---|---|
| `execute speed-test <interface> <mode> <max-up> <min-up> <max-down> <min-down>` | A bandwidth measuring tool. |

## execute speed-test-custom

| Syntax | Description |
|---|---|
| `execute speed-test-custom <interface> <server>` | Run speed test to a custom server. |

## execute speed-test-legacy

| Syntax | Description |
|---|---|
| `execute speed-test-legacy <interface> <server> <mode>` | A bandwidth measuring tool. |

## execute speed-test-options

| Syntax | Description |
|---|---|
| `execute speed-test-options blksize <blksize>` | Set blksize. |
| `execute speed-test-options ctrl-port <port>` | Set test controller port. |
| `execute speed-test-options duration <duration>` | Set test duration in seconds. |
| `execute speed-test-options get-token` | Obtain test token via ipsec tunnel. |
| `execute speed-test-options max-down <max-down>` | Set maximum downloading rate (kbps). |
| `execute speed-test-options num-stream <num_stream>` | Set number of streams in TCP test. |
| `execute speed-test-options protocol <protocol>` | Set protocol. |
| `execute speed-test-options reset` | Reset options to default. |
| `execute speed-test-options server-port <port>` | Set test server port. |
| `execute speed-test-options show` | Show options. |
| `execute speed-test-options tos <tos>` | Set TOS. |

## execute speed-test-server

| Syntax | Description |
|---|---|
| `execute speed-test-server download` | Download server list from FortiGate Cloud. |
| `execute speed-test-server list` | List all available servers. |

## execute ssh

| Syntax | Description |
|---|---|
| `execute ssh <user@host> <port>` | Simple SSH client. |

## execute ssh6

| Syntax | Description |
|---|---|
| `execute ssh6 <user@host> <port>` | Simple IPv6 SSH client. |

## execute ssh6-options

| Syntax | Description |
|---|---|
| `execute ssh6-options interface <string>` | Auto \| <outgoing interface>. |
| `execute ssh6-options reset` | Reset settings. |
| `execute ssh6-options source6 <xxxx:xxxx:xxxx:xxxx:xxxx:xxxx:xxxx:xxxx>` | Auto \| <source interface IPv6>. |
| `execute ssh6-options view-settings` | View current settings for SSH (IPv6) option. |

## execute ssh-options

| Syntax | Description |
|---|---|
| `execute ssh-options interface <string>` | Auto \| <outgoing interface>. |
| `execute ssh-options reset` | Reset settings. |
| `execute ssh-options source <xxx.xxx.xxx.xxx>` | Auto \| <source interface IP>. |
| `execute ssh-options view-settings` | View the current settings for SSH option. |

## execute ssh-regen-keys

| Syntax | Description |
|---|---|
| `execute ssh-regen-keys` | Regenerate SSH server keys. |

## execute switch-controller

| Syntax | Description |
|---|---|
| `execute switch-controller custom-command <cmd-name> <target-switch>` | Push a FortiSwitch custom command to a FortiSwitch device. |
| `execute switch-controller diagnose-connection <switch>` | Get FortiSwitch connection diagnostics. |
| `execute switch-controller diagnose-connection-v6 <switch>` | Get FortiSwitch IPv6 connection diagnostics. |
| `execute switch-controller dsl reset <switch> <port>` | Reset DSL module on port of FortiSwitch. |
| `execute switch-controller dsl update ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Upload a DSL image from FTP server. |
| `execute switch-controller dsl update tftp <string> <tftp server> <switch> <port>` | Upload a DSL image from TFTP server. |
| `execute switch-controller flapguard reset <switch-name> <port>` | Reset flapguard on port. |
| `execute switch-controller get-component-status <switch>` | Get FortiSwitch component status. |
| `execute switch-controller get-conn-status <switch>` | Get FortiSwitch connection status. |
| `execute switch-controller get-physical-conn dot <fortilink-name>` | Get FortiLink connectivity graph in dot output format. |
| `execute switch-controller get-physical-conn standard <fortilink-name>` | Get FortiLink connectivity graph in standard output format. |
| `execute switch-controller get-sync-status all` | Get FortiSwitch sync status. |
| `execute switch-controller get-sync-status group <group>` | Get FortiSwitch sync status by group. |
| `execute switch-controller get-sync-status serial <switch-serial-number>` | Get FortiSwitch sync status by switch serial number. |
| `execute switch-controller get-upgrade-status` | Get FortiSwitch upgrade status. |
| `execute switch-controller ssh <user> <switch>` | SSH to FortiSwitch. |
| `execute switch-controller switch-action bpdu-guard reset <switch> <port>` | Reset BPDU guard on switch-interface. |
| `execute switch-controller switch-action cable-diag <switch> <port>` | Run a TDR diagnostic test on the specified FortiSwitch port. |
| `execute switch-controller switch-action factory-reset <switch>` | Set FortiSwitch to factory default settings. |
| `execute switch-controller switch-action flow-tracking expire-flows-all <switch>` | expire-flows-all Expire all flows in the FortiSwitch. |
| `execute switch-controller switch-action igmp-snoop clear-learned <switch>` | clear-learned Clear FortiSwitch IGMP snooping multicast Groups and Queriers. |
| `execute switch-controller switch-action loop-guard reset <switch> <port>` | Reset loop-guard on switch-interface. |
| `execute switch-controller switch-action mclag stats clear icl <switch>` | icl Clears MCLAG inter-chassis-link statistics. |
| `execute switch-controller switch-action physical-ports led-flash tier2plus <time>` | led-flash tier2plus Enable LED flash mode on all tier 2 and lower FortiSwitch units. |
| `execute switch-controller switch-action poe reset <switch> <port>` | Reset PoE port on FortiSwitch. |
| `execute switch-controller switch-action restart delay all` | Restart delay all FortiSwitch devices. |
| `execute switch-controller switch-action restart delay switch-id <switch>` | switch-id Restart delay FortiSwitch device identified by switch name. |
| `execute switch-controller switch-action restart swtp all` | Restart all FortiSwitch devices. |
| `execute switch-controller switch-action restart swtp switch-group <switch-group ID>` | switch-group Restart FortiSwitch devices belonging to switch-group. |
| `execute switch-controller switch-action set-standalone <switch>` | Set FortiSwitch to local/non-FortiLink mode. |
| `execute switch-controller switch-action sticky-mac delete-unsaved interface <switch> <port>` | delete-unsaved interface Delete specific interface's unsync Sticky MAC entries on FSW. |
| `execute switch-controller switch-action sticky-mac save interface <switch> <port>` | interface Sync and save specific interface Sticky MAC entries to config file (loads entries on boot). |
| `execute switch-controller switch-software cancel all` | Cancel staged image to all FortiSwitch devices. |
| `execute switch-controller switch-software delete <all>\|<image-name>` | Delete FortiSwitch image. |
| `execute switch-controller switch-software list-available` | List FortiSwitch image(s) available on FortiGate. |
| `execute switch-controller switch-software stage all <filename>` | Stage image to all FortiSwitch devices. |
| `execute switch-controller switch-software upgrade <switch> <filename>` | Upgrade FortiSwitch image to a managed FortiSwitch device. |
| `execute switch-controller switch-software upload ftp <string> <ftp server>[:ftp port]` | Upload a FortiSwitch image from FTP server. |
| `execute switch-controller switch-software upload tftp <string> <tftp server>` | Upload a FortiSwitch image from TFTP server. |
| `execute switch-controller virtual-port-pool request <switch> <port>` | Request virtual port from pool. |
| `execute switch-controller virtual-port-pool return <switch> <port>` | Return virtual port to pool. |
| `execute switch-controller virtual-port-pool show` | Show details of virtual ports in pool. |
| `execute switch-controller virtual-port-pool show-by-pool <pool>` | Show details of virtual ports in pool by pool name. |
| `execute switch-controller virtual-port-pool show-by-tag <tag>` | Show details of virtual ports in pool by tag name. |

## execute sync-IPSec

| Syntax | Description |
|---|---|
| `execute sync-IPSec` | Sync all IPSec from peers. |

## execute sync-session

| Syntax | Description |
|---|---|
| `execute sync-session` | Sync all sessions from peers. |

## execute system

| Syntax | Description |
|---|---|
| `execute system custom-language import <string>` | Import a custom language from the TFTP server. |
| `execute system fortisandbox test-connectivity <device-name>` | Query FortiSandbox connection status. |

## execute tac

| Syntax | Description |
|---|---|
| `execute tac report` | Debug report. |

## execute telnet

| Syntax | Description |
|---|---|
| `execute telnet <dest> <port>` | Simple telnet client. |

## execute telnet-options

| Syntax | Description |
|---|---|
| `execute telnet-options reset` | Reset settings. |
| `execute telnet-options source <xxx.xxx.xxx.xxx>` | Auto \| <source interface IP>. |
| `execute telnet-options view-settings` | View the current settings for TELNET option. |

## execute test

| Syntax | Description |
|---|---|
| `execute test tftp-analytics-report <ip> <dir> <checksum>` | tftp analytics report. |

## execute time

| Syntax | Description |
|---|---|
| `execute time <hh:mm:ss>` | System time. |

## execute traceroute

| Syntax | Description |
|---|---|
| `execute traceroute <dest>` | Traceroute {IP\|hostname}. |

## execute traceroute-options

| Syntax | Description |
|---|---|
| `execute traceroute-options device <string>` | Auto \| <ifname>. |
| `execute traceroute-options queries <integer>` | Integer value to specify number of queries per hop. |
| `execute traceroute-options reset` | Reset settings. |
| `execute traceroute-options source <string>` | Auto \| <source interface IP>. |
| `execute traceroute-options use-sdwan <string>` | Use SD-WAN rules to get output interface <yes \| no>. |
| `execute traceroute-options view-settings` | View the current options of traceroute. |
| `execute traceroute-options vrf <interger>` | VRF ID. |

## execute tracert6

| Syntax | Description |
|---|---|
| `execute tracert6` | Traceroute for IPv6. |

## execute update-av

| Syntax | Description |
|---|---|
| `execute update-av` | Update AV engine/definitions. |

## execute update-eip

| Syntax | Description |
|---|---|
| `execute update-eip` | Update external IP. |

## execute update-external-resource

| Syntax | Description |
|---|---|
| `execute update-external-resource <name>` | Download external resource. |

## execute update-ffdb-on-demand

| Syntax | Description |
|---|---|
| `execute update-ffdb-on-demand` | Update ondemand FFDB from FDS. |

## execute update-geo-ip

| Syntax | Description |
|---|---|
| `execute update-geo-ip` | Update IP Geography DB. |

## execute update-ips

| Syntax | Description |
|---|---|
| `execute update-ips` | Update IPS engine/definitions. |

## execute update-now

| Syntax | Description |
|---|---|
| `execute update-now` | Update now. |

## execute update-sata-firmware

| Syntax | Description |
|---|---|
| `execute update-sata-firmware` | Update SATA firmware. |

## execute update-src-vis

| Syntax | Description |
|---|---|
| `execute update-src-vis` | Update src-vis object. |

## execute upd-vd-license

| Syntax | Description |
|---|---|
| `execute upd-vd-license <license key>` | Update VDOM license. |

## execute upload

| Syntax | Description |
|---|---|
| `execute upload config ftp <string> <comment> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Load config file from FTP server. |
| `execute upload config tftp <string> <comment> <tftp server>` | Load config from TFTP server to local disk. |
| `execute upload config usb <string> <comment>` | Load config from USB to local disk. |
| `execute upload image ftp <string> <comment> <ftp server>[:ftp port] <Enter>\|<user> <passwd>` | Load image from FTP server. |
| `execute upload image tftp <string> <comment> <tftp server>` | Load image from TFTP server to local disk. |
| `execute upload image usb <string> <comment>` | Load image from USB to local disk. |
| `execute upload report-img ftp <string> <ftp server>[:ftp port] <Enter>\|<user> <passwd> <Enter>` | upload report image file from ftp server |
| `execute upload report-img tftp <string> <tftp server> <Enter>` | upload report image file from tftp server |

## execute usb-device

| Syntax | Description |
|---|---|
| `execute usb-device disconnect` | Disconnect a USB device. |
| `execute usb-device list` | Display the lists of the USB device. |
| `execute usb-device modeswitch <argument string>` | Perform usb device mode switch |

## execute usb-disk

| Syntax | Description |
|---|---|
| `execute usb-disk eject` | Eject the USB disk. |
| `execute usb-disk format` | Format the USB disk. |
| `execute usb-disk list` | Display the contents of the USB disk. |
| `execute usb-disk rename <old> <new>` | Rename file in the USB disk. |

## execute vin

| Syntax | Description |
|---|---|
| `execute vin show` | Show vin status. |

## execute vm-license

| Syntax | Description |
|---|---|
| `execute vm-license <token> <proxy>` | Download VM license from FortiCare. |

## execute vm-license-options

| Syntax | Description |
|---|---|
| `execute vm-license-options account-password <string>` | Account password. |
| `execute vm-license-options count <integer>` | FortiFlex license download count (default=1, 0 means infinite). |
| `execute vm-license-options government <string>` | For government use <yes \| no>. |
| `execute vm-license-options interval <integer>` | FortiFlex license download interval (1-3600 sec, default=60). |
| `execute vm-license-options proxy <string>` | HTTP proxy URL. |
| `execute vm-license-options reset` | Reset options. |
| `execute vm-license-options show` | Show options. |
| `execute vm-license-options token <string>` | Token. |

## execute voice-controller

| Syntax | Description |
|---|---|
| `execute voice-controller get-conn-status <voice-id>` | Get FortiVoice connection status. |
| `execute voice-controller get-sync-status all` | Get all FortiVoice sync status. |
| `execute voice-controller get-sync-status voice-id <voice-id>` | Get FortiVoice sync status by ID. |
| `execute voice-controller sound-file download <voice> <object-name> <language>` | Download a sound file to FortiVoice. |
| `execute voice-controller sound-file import tftp <vdom> <string> <tftp server> <object-name>` | Import a sound file from TFTP server. |
| `execute voice-controller voice-action factory-reset <voice>` | Set FortiVoice to factory default settings. |

## execute vpn

| Syntax | Description |
|---|---|
| `execute vpn certificate ca export tftp <string>` | Export CA certificate to a TFTP server. |
| `execute vpn certificate ca import auto <string>` | Import CA certificate via SCEP. |
| `execute vpn certificate ca import bundle <string> <ip>` | Import certificate bundle from a TFTP server. |
| `execute vpn certificate ca import est <string>` | Import CA certificate via EST. |
| `execute vpn certificate ca import tftp <string> <tftp server>` | Import CA certificate from a TFTP server. |
| `execute vpn certificate crl import auto <string>` | Update CRL. |
| `execute vpn certificate ems_ca import tftp <string> <tftp server>` | Import Testing EMS CA certificate from a TFTP server. |
| `execute vpn certificate hsm-local gch-get-versions <string>` | List available crypto-key-versions. |
| `execute vpn certificate hsm-local status <string>` | Status check for an hsm-local certificate. |
| `execute vpn certificate hsm-local verify <string>` | Verify between hsm-local certificate and its private key. |
| `execute vpn certificate local export scp <string>` | Export local certificate or request to a SCP server. |
| `execute vpn certificate local generate cmp-ec <string>` | Generate a ECDSA certificate request over CMPv2. |
| `execute vpn certificate local generate cmp-rsa <string> <number> <string>` | Generate a RSA certificate request over CMPv2. |
| `execute vpn certificate local generate default-ssl-ca` | Generate the default CA certificate used by SSL Inspection. |
| `execute vpn certificate local generate ec <string>` | Generate an elliptic curve certificate request. |
| `execute vpn certificate local generate est <string>` | Generate an certificate via Enrollment over Secure Transport. |
| `execute vpn certificate local generate rsa <string> <number> <string>` | Generate a RSA certificate request. |
| `execute vpn certificate local import scp <scp server>[:scp port] <user> <passwd> <string> <string>` | Import the signed certificate from a SCP server. |
| `execute vpn certificate local import tftp <string> <tftp server> <string> <Enter>\|<passwd>` | Import the signed certificate from a TFTP server. |
| `execute vpn certificate local verify <string>` | Verify certificate and private key files match and regenerate if mismatched. |
| `execute vpn certificate remote export tftp <string>` | Export REMOTE certificate to a TFTP server. |
| `execute vpn certificate remote import tftp <string> <tftp server>` | Import REMOTE certificate from a TFTP server. |
| `execute vpn ikecrypt dhperf generate <rounds>` | Run DH generate benchmark. |
| `execute vpn ipsec tunnel down <phase2> <phase1> <serial>` | Shut down the specified IPsec tunnel. |
| `execute vpn ipsec tunnel up <phase2> <phase1> <serial>` | Activate the specified IPsec tunnel. |
| `execute vpn qat provider` | Run QAT provider test. |
| `execute vpn sslvpn del-all <tunnel>` | Delete all connections under current VDOM. |
| `execute vpn sslvpn del-tunnel <index>` | Type Delete session connection.                                         string |
| `execute vpn sslvpn del-web <index>` | Delete web connection. |
| `execute vpn sslvpn list <web\|tunnel>` | List connections. |

## execute wake-on-lan

| Syntax | Description |
|---|---|
| `execute wake-on-lan <interface> <host-mac> <protocol> <port> <ip> <password>` | Wake On LAN command. |

## execute webcache

| Syntax | Description |
|---|---|
| `execute webcache delete regular-expression <pattern>` | Delete objects matching a regular expression in webcache. |
| `execute webcache delete status` | Query pattern deletion status. |
| `execute webcache delete wildcard <pattern>` | Delete objects matching a wildcard in webcache. |

## execute webfilter

| Syntax | Description |
|---|---|
| `execute webfilter quota-reset <wf-profile> <endpoint>` | Reset the WF quota for a given user. |

## execute wireless-controller

| Syntax | Description |
|---|---|
| `execute wireless-controller create-sae-pk <string>` | Create SAE PK keys. |
| `execute wireless-controller delete-wtp-image <all>\|<all-pushing>\|<image-name>` | Delete WTP images. |
| `execute wireless-controller hs20-icon backup-icon ftp <string> <ftp server>[:ftp port]` | Backup a hotspot icon to FTP server. |
| `execute wireless-controller hs20-icon backup-icon tftp <string> <tftp server>` | Backup a hotspot icon to TFTP server. |
| `execute wireless-controller hs20-icon delete-hs-icon` | Delete hotspot icons. |
| `execute wireless-controller hs20-icon list-hs-icon` | List hotspot icons. |
| `execute wireless-controller hs20-icon upload-icon ftp <string> <ftp server>[:ftp port]` | Upload a hotspot icon from FTP server. |
| `execute wireless-controller hs20-icon upload-icon tftp <string> <tftp server>` | Upload a hotspot icon from TFTP server. |
| `execute wireless-controller led-blink <wtp-id> <mode> <duration>` | Blink status LED or power LED of managed FortiAP. |
| `execute wireless-controller list-wtp-image` | List WTP images. |
| `execute wireless-controller mpsk-key create-keys <string>` | Create random MPSK keys. |
| `execute wireless-controller push-wtp-image <vdom> <wtp-id> <filename>` | Push WTP image to a managed WTP. |
| `execute wireless-controller reset-wtp <all>\|<SN>\|<wtp-group>` | Restart managed WTP. |
| `execute wireless-controller restart-acd` | Restart wireless controller daemon. |
| `execute wireless-controller restart-stad` | Restart sta daemon. |
| `execute wireless-controller restart-wtpd` | Restart local WTP daemon. |
| `execute wireless-controller restore-wtp-image ftp <all>\|<SN>\|<SN-prefix>\|<wtp-group> <string> <ftp` | Restore WTP image from FTP server. |
| `execute wireless-controller restore-wtp-image scp <all>\|<SN>\|<SN-prefix>\|<wtp-group> <string>` | Restore WTP image from SCP server. |
| `execute wireless-controller restore-wtp-image tftp <all>\|<SN>\|<SN-prefix>\|<wtp-group> <string>` | Restore WTP image from TFTP server. |
| `execute wireless-controller restore-wtp-image url <all>\|<SN>\|<SN-prefix>\|<wtp-group> <url>` | Restore WTP image from URL with HTTP/HTTPS protocols. |
| `execute wireless-controller rolling-wtp-upgrade <all>\|<SN>\|<wtp-group>` | Rolling upgrade managed WTP. |
| `execute wireless-controller spectral-scan <wtp-id> <radio-id> <mode> <duration> <channel> <report-` | Enable/disable spectral scan. |
| `execute wireless-controller upload-wtp-image ftp <string> <ftp server>[:ftp port] <Enter>\|<user>` | Upload a WTP image from FTP server. |
| `execute wireless-controller upload-wtp-image tftp <string> <tftp server>` | Upload a WTP image from TFTP server. |
