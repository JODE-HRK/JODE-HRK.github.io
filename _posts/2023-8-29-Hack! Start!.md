---
title: Hack!Start!
tags:
  - Pentesting
  - Hack
  - 动态规划
  - 最长不下降子序列
---

# Hack! Start!

It is very excited for me because for many years, I am eager to learn the hack knowledge. Now, I finally get touch with them.

For beginning, we can use the 

[HackTheBox]: https://app.hackthebox.com

 as the training platform.

Register a new account and start your exploration.



On the left side, click the **Starting Point** to start.



At the first machine **Meow**, there are several important knowledge:

- ping command is used to test connection to the target with an ICMP echo request.
- nmap is the most common tool for finding open ports on a target.



At the second machine **Fawn**:

- FTP: File Transfer Protocol and usually listen on port 21.
- SFTP: Secure File Transfer Protocol
- nmap -o **-o** enable OS detection
- ftp -h **-h** open the help menu
- In FTP, you can use the **anonymous ** log in without having a account.
- **230** response code means FTP "Login Successful"
- In FTP, we can use **get** to download file.



At the third machine **Dancing**:

- SMB: Server Message Block

- SMB usually on the port 445

- **smbclient -L [target]** is used to show the available shares.

- Files with out **$** we can access with a blank password

- To enter the SMB shell, use the command

  ````
  smbclient \\\\target\\Files
  ````

- **get** command to specific files.



At the forth machine **Redeemer**:

- ```nmap -p- — min-rate 5000 -sV target_ip``` control the time and get the information about the services on the opening port.
- Redis (Remote dictionary Server) is open-source advanced NoSQL key-value data store used as a database, cache, and message broker.  The data is stored in a dictionary format having key-value pairs. **The database is stored in the server’s RAM (in-memory) to enable fast data access.**  In-memory Database.
- ```redis-cli -h [target]``` can log in to the redis server
- ```info``` can show the server information
- keyspace provides statics on the main dictionary of each database.
- ```select 0``` to choose the database you desired (here is 0)
- ```keys *``` lists all the keys present in the database
- ```get flag``` get desired file content (here is flag)