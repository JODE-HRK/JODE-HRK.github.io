---
title: Hack Basic 1: Brute Force
tags:
  - Tools
  - Hack
  - Penetration Test
---

## Hack Basic 1: Brute Force

This technical is suitable for initial attempt and if you know target using weak credential.

To brute force a account, it is not good to randomly choose username and password. 

Totally, the whole process can be described three steps.

1. make wordlist for username and password.
2. start brute force

### Tools

For producing wordlist, I used **crunch**.

```crunch min_length max_length character_to_use -o target_file```

For start crack, I used **hydra**.

```hydra -L username_file -P password_file -t threads_num <protocl>://<ip>```

```hydra -l specific_user -p specific_passord -t threads_num <protocl>://<ip>```

```hydra -C file -t threads_num <protocl>://<ip> ``` for user:password format file.



Of course,the dictionary you created might be very large. I highly recommend you to use the dictionary in Kali system.

These files are located at ```/usr/share/wordlist``` .