#!/usr/bin/env bash

BASE_DIR=`pwd` ; export BASE_DIR
BUILD_NUMBER=$1; export BUILD_NUMBER
tagName=builds/b${BUILD_NUMBER} ; export tagName
OS=`cat /etc/os-release | awk 'NR==1{print $1}' | cut -d"=" -f2 | tr -d '"' `; export OS
GIT_DIR=`which git` ; export GIT_DIR

git_ubuntu_tag()
{
which git > /dev/null 2>&1
if [ $? -eq 0 ]; then
    ### git configuration ###
    eval `ssh-agent -s`
    ssh -vT git@bitbucket.org
    sudo ${GIT_DIR} config --global user.name "jenkins_qcs_builds"
    sudo ${GIT_DIR} config --global user.email "jenkins_qcs_builds@quickencloud.onmicrosoft.com"
    sudo ${GIT_DIR} config --list

    ### check if a git tag exist ###
    ${GIT_DIR} ls-remote --tags 2>/dev/null | grep $tagName 1>/dev/null
    if [ $? -eq 0 ]; then
        echo "Git tag $tagName exists."
    else
        echo "Git tag $tagName does not exist."
        sudo ${GIT_DIR} tag -a "$tagName" -m "`sudo ${GIT_DIR} log -1 --format=%s`"
        echo "Created a new tag, $tagName"

        ### push a git tag ###
        sudo ${GIT_DIR} push origin $tagName
    fi

else
    echo "Git isn't available on system. Please install Git !!!"
fi
}


if [ ${OS} = Ubuntu ]; then
    git_ubuntu_tag
else
  echo "Not an Ubuntu OS."
fi
