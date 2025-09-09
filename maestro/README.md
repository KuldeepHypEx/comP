# End-To-End Mobile Automation Suite

We use [Maestro](https://maestro.mobile.dev) to run our mobile E2E tests. We recommend reading through the docs to get a feel for the commands and the test file formatting.

Follow the instructions here to install it on your machine: [Installation](https://maestro.mobile.dev/getting-started/installing-maestro)

## Test File Organization
In the top-level `maestro` folder we keep the test suite files. These files will run multiple tests in a row as a group.

Individual test files are in the `tests` folder. These are tests that would be included in a higher level suite.

Page specific flows and data are in the `pages` folder. These files are for handling pages or UI elements that need to be interacted with as part of multiple tests.

## Running Tests Locally
Assuming you have either an emulator or a physical Android device running with an internal release build installed, you can run the Android basic acceptance tests with the following command: `maestro test ./maestro/android-bat.yml`

Assuming you have an iOS simulator running with an internal release build installed, you can run the iOS basic acceptance tests with the following command: `maestro test ./maestro/ios-bat.yml`

## Running Tests Locally single test file 
from simplifi-mobile directory run ./run_maestro_test.sh script 
Example:
bnovak@mac-bnovak simplifi-mobile % ./run_maestro_test.sh. 
user will be prompted which platform to run Android or IOS: A for android I for IOS
user will be prompted to provide path to the test file . Example: tests/smoke/categories/C100990_verifyNewUser.yml 
user will be prompted to log in. If user already logged in to the app in emulator then select "N" else "Y"
Then user will be prompted if it's a basic authentication or qbp authentication Y/N"
If user selects "Y" to login then user has a choice to reset testing environment (dataset).
If user selects "Delete" current dataset(s) will be deleted then user will be asked to complete SGF,
If user can select "Create", current dataset(s) will be deleted and new one created.

## Running Tests in Maestro Cloud
First you will need a Maestro Cloud account. You can log into your account using the following command

`maestro login`

Follow the printed instructions to log in.

To run the Android tests on Maestro Cloud you will need a copy of the Android APK file. You pass the path to the APK file and our flows folder to the CLI:

`maestro cloud ./Simplifi.apk ./maestro`

To run the iOS tests on Maestro Cloud you will need a copy of the iOS simulator app build. You pass the path to the app file and our flows folder to the CLI:

`maestro cloud ./Simplifi.app ./maestro`

Check out the [quickstart docs](https://console.mobile.dev/quickstart?teamId=c59b1d8d-03fd-4fea-80ab-ff1babc1a9bf) for more info
