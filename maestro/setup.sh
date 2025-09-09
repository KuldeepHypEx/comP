#!/bin/bash

############## Don’t Modify this part of script #####################
# This basically updates ADB version to support Maestro framework
echo "[INFO] Updating ADB to support Maestro framework..."
sudo rm -f /usr/bin/adb
sudo rm -rf /usr/lib/android-sdk/platform-tools
sudo mkdir -p /usr/local/android-sdk

cd /usr/local/android-sdk/
sudo curl -OL https://dl.google.com/android/repository/platform-tools-latest-linux.zip
sudo unzip platform-tools-latest-linux.zip
sudo rm -f platform-tools-latest-linux.zip
sudo ln -s /usr/local/android-sdk/platform-tools/adb /usr/bin/adb
sudo cp -r /usr/local/android-sdk/platform-tools /usr/lib/android-sdk/

################### Setting up Maestro ##################
echo "[INFO] Installing Maestro..."
mkdir -p ~/maestro-dir
cd ~/maestro-dir
export MAESTRO_VERSION=1.39.13
curl -fsSL "https://get.maestro.mobile.dev" | bash
sleep 5
export PATH="$PATH:$HOME/.maestro/bin"
