---
title: C++ Preparation
tags:
  - C++
  - install
---

# **C++ Preparation**

## **C++ Compiler Installation**

- Windows

  ```English
  download from https://www.mingw-w64.org/downloads/ and extract it. Final, add the path of the bin folder to Environment parameter. 
  ```

- Ubuntu

  ```bash
  sudo apt install g++
  sudo apt install build-essential
  sudo apt-get install libssl-dev
  sudo apt install libprotoc-dev
  gcc -v to check version
  ```

## Cmake

CMake is an open-source, cross-platform family of tools designed to build, test and package software. CMake is used to control the software compilation process using simple platform and compiler independent configuration files, and generate native makefiles and workspaces that can be used in the compiler environment of your choice. 

Install:

- Ubuntu

  ```bash
  wget download from https://github.com/Kitware/CMake/releases, choose the file name similar as this cmake-3.27.0-rc4-linux-x86_64.tar.gz
  extract the file and start ./bootstrap
  
  
  command:
  make
  sudo make install
  
  done!!!!
  ```


## Boosts Library

install 

- **Ubuntu**

  ```bash
  sudo apt update && sudo apt upgrade
  sudo apt-get install build-essential g++ python3-dev autotools-dev libicu-dev libbz2-dev libboost-all-dev
  get download link from https://www.boost.org/users/download/ and use wget get the file
  extract the file
  cd boost_....
  ./bootstrap.sh --prefix=/usr/ ###  save the compiled library files under /usr/include/boost
  sudo ./b2 install 
  ```

  

## MySQL Connector/C++

**Install preliminary:** Boost, Cmake, Git

- Ubuntu

  ```bash
  git clone https://github.com/mysql/mysql-connector-cpp.git
  cd mysql-connector-cpp
  git checkout 8.0  ## change the branch
  cmake .
  make clean
  make
  make install  ## make install copies the header files to the directory /usr/local/include. The mysql_connection.h and mysql_driver.h header files are copied.
  ### use the example files: examples/standalone_example.cpp
  g++ -o test_install \
    -I/usr/local/include -I/usr/local/include/cppconn \
    -Wl,-Bdynamic standalone_example.cpp -lmysqlcppconn
  ### Make sure the dynamic library which is used in this case can be found at runtime:
  export LD_LIBRARY_PATH=/usr/local/lib 
  ./test_install localhost root password database
  ### should see
  Connector/C++ standalone program example...
  ... running 'SELECT 'Welcome to Connector/C++' AS _message'
  ... MySQL replies: Welcome to Connector/C++
  ... say it again, MySQL
  ....MySQL replies: Welcome to Connector/C++
  ... find more at http://www.mysql.com
  ```

  