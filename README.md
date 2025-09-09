# Simplifi Mobile

## Development

#### Environment Setup

[React Native](reactnative.dev) development requires tooling for JavaScript, iOS, and Android. We recommend setting up [Homebrew](brew.sh) to help manage the many tools and dependencies required for your development environment.

After running the Homebrew install script from their site, you will likely need to add Homebrew to your path in your shell config (`~/.zshrc` file)

`export PATH=/opt/homebrew/bin:$PATH`

#### JavaScript

We are currently using Node.js version 20. You can find this on [nodejs.org](nodejs.org), or install it via Homebrew, or use your preferred node version management tool.

`brew install node@20`

We use [pnpm](pnpm.io) as our package manager. You can install pnpm with Node.js' built-in package manager [npm](pnpm.io/installation#using-npm) to get the right version for this project.

`npm install -g pnpm@8.5.0`

React Native uses a tool called `watchman` to detect file changes during development. Install it with Homebrew:

`brew install watchman`

Before installing JavaScript packages, you will need to complete the iOS setup instructions.

#### iOS

Install [Xcode](https://apps.apple.com/us/app/xcode/id497799835) from the mac app store. **Make sure you download version 16.2** 

[Ruby](ruby-lang.org) is used to manage iOS dependencies. There is a version of Ruby included with MacOS, but it is not the required version.

To install the right version of Ruby, we recommend using a tool called [rbenv](github.com/rbenv/rbenv). Their docs recommend installing rbenv and a tool called ruby-build with Homebrew.

`brew install rbenv ruby-build`

You can then initialize rbenv in your shell:

`rbenv init`

This command should have added this line to your shell config (`~/.zshrc` file) to automatically initialize rbenv in the future:

`eval "$(rbenv init - zsh)"`

Next use rbenv to install Ruby version 2.7.5:

`rbenv install 2.7.5`

And finally set this version as the default for your shell:

`rbenv global 2.7.5`

You can test that you have the right Ruby executable with the `which` command:

`which ruby`

This should print out the path to the Ruby executable, which should be your user directory and the the following subdirectory:

`.rbenv/shims/ruby`

You can also print out the current Ruby version with the following command:

`ruby -v`

You will now need to install the [Bundler](https://bundler.io) library with Ruby's built-in `gem` command:

`gem install bundler`

Note: You should NOT need to use `sudo` to install gems if you have Ruby configured correctly.

Your iOS development environment is now ready! When opening the project in Xcode, be sure to open the workspace file:

`simplifi-mobile/app/ios/Simplifi.xcworkspace`

Note that the project will not build until you have completed the "Installing Dependencies" step later in the README.

#### Android

Install [Android Studio](https://developer.android.com/studio) from their official website.

You will need Java and some Android Command Line Tools. Luckily these are available after installing Android Studio. Add the following your shell config (`~/.zshrc` file) and restart your terminal:

```
export JAVA_HOME=/Applications/Android\ Studio.app/Contents/jbr/Contents/Home
export ANDROID_HOME=~/Library/Android/sdk
export PATH=$ANDROID_HOME/tools:$PATH
export PATH=$ANDROID_HOME/platform-tools:$PATH
```

Android Studio needs to be able to find your local Node.js binary. After opening Android Studio open the "Tools" menu and select "Create command line launcher". This will allow you to use the `studio` command in your terminal to open the Simplifi project:

`studio android`

The above command will open our project in Android Studio. If you get errors in the IDE you will likely need to install a few versions of the Android SDK in the SDK manager. You may notice a pop up saying the Android Gradle Plugin can be upgraded. Do not upgrade your gradle plugin as the newest version breaks the Android build. Note that the project will not build until you have completed the "Installing Dependencies" step later in the README.

Your Android development environment is now ready!

If you are having trouble with Android studio, you can try and manually trigger an Android build with:

`pnpm run android`

#### Installing Dependencies

Run `pnpm install`.

Several post install scripts will run and automatically install Bit modules as well as native iOS modules.

#### Running The Development Server

The easiest way to run the development server is with `pnpm start`. Sometimes, I find it's
better to execute `./node_modules/.bin/react-native start` since it won't clear the cache
on every build like the latter. However, make sure you know when it might be applicable to
clear the cache or you could run into very strange build issues.

### Adding A New Component

Whenever you identify a reusable component, make sure to extract it to `/src/components`.
To differentiate between RNP (React Native Paper) components, the naming convention is `SCamelCaseName` where the `S` indicates it's an internal **Simplify** component.

In an effort to standardise the creation of components, make use to use `pnpm run new:component <component-name>`. This will scaffold the required files in `/app/src/components/<component-name>/`.

### Testing Changes to Shared `app-components`

Clone the `app-components` repository to a new empty directory, separate from this mobile repository.
You should clone it into the same parent folder that contains this repository, so that they are next to each other

`git clone git@bitbucket.org:quicken/app-components.git`


Next, install [fswatch](https://github.com/emcrisostomo/fswatch) via homebrew

`brew install fswatch`

Next, from the root of this repository, run the following script that will link app-components into the node_modules of this project:

`pnpm link-app-components`

This script will watch for any changes in the app-components repo and copy updates over to this repo.

Note that the app-components repo must be in a folder next to this repo. The script looks for it at the following relative path: `../app-components`

Now any changes you make to your local clone of `app-components` should reflect in this repository!


### Plaform colors - PLEASE READ:

Simplifi mobile app now uses platform colors. If there is a change to the main qknPalette in app-commponents,
or if there is a requirement to add a new color variant, please add it to platform-colors-config.js file (example below):
myNewColor: {
  light: qknColors.green[700],
  dark: qknColors.green[400],
}

Once it is added, please run the following command to re-generate/update platform colors:

`pnpm update-platform-colors`

Once the colors are generated successfully, new color(s) can be imported from 'src/colors' and used:
import { myNewColor } from 'src/colors';

myStyle: {
  backgroundColor: myNewColor,
}.

Please note that Platform colors are of type `OpaqueColorValue`.
There is also another color type `ColorValue` which is either a `string | OpaqueColorValue`, this is mainly to suppport 'transparent' color cases.

All platform colors are available on the native side of iOS and Android. They can be used for widgets, passcode screens etc.

TWA
===
Simplifi also supports a trusted web activity(TWA). TWA is a bare-bone Android app with just one activity that wraps our Progressive Web App and launches it within the Android Activity. TWA is built for chromebooks and it can be installed from the playstore. When we release our android app, we also include TWA apk along with our android APK. Whoever installs Simplifi from the playstore on Chromebook, they get TWA app instead of our Android app.

To learn more about TWAs, please visit: https://developer.chrome.com/docs/android/trusted-web-activity/quick-start/

Please note that TWA is built and uploaded manually mainly due to the frequent changes to the Bubblewrap librarfy. Following is the build process:

TWA android code is located under `simplifi-mobile/pwa-trusted-web-activity` directory. There are two main files:
`twa-manifest.json and build.gradle`. There is no other code in the project.

TWA is built using a library called Bubblewrap. (https://github.com/GoogleChromeLabs/bubblewrap)

  Making changes:
  ==============
  If there are changes to manifest.json on web (https://simplifi.quicken.com/manifest.json), please make appropriate changes to twa-manifest file manually and please increment: 1) `versionName` in app/build.grade and 2) "appVersionName" and "appVersion" twa-manifest.json file.

  After making the version name change and other twa-manifest changes, please run the following command to regenerate the project:
  `bubblewrap update --appVersionName="1.0.4"` (replace version with the approrpiate name)

  Please note that there is an open issue on bubblewrap that removes ad_id from AndroidManifest.xml file. Manually ignore changes to the file:
  `git restore app/src/main/AndroidManifest.xml`.
  bug link: https://github.com/GoogleChromeLabs/bubblewrap/issues/724

  Please commit all other changes and push.

  Building (CI/CD - jenkins):
  ================================
  Please select "Build TWA" when running the store release job on jenkins.
  This option updates TWA, builds it, uploads to dropbox and playstore.

  Building locally on your machine:
  =================================
  If you ever want to do this locally, here are the steps.

  After that, please run the following command to generate signed APK:

  `bubblewrap build --signingKeyPath='<path here>' --signingKeyAlias='<key alias name>'`

  Please note that running this command will prompt for keystore and key password. You can also skip signing by passing skipSigning flag.

  From their documentation: "The command will ask the user for they key store passwords. Alternatively, users can set the passwords as enviromental variables, which allows running build as part of a continuous integration. Set BUBBLEWRAP_KEYSTORE_PASSWORD for the key store password and BUBBLEWRAP_KEY_PASSWORD as the key password."

  More info here: https://github.com/GoogleChromeLabs/bubblewrap/tree/main/packages/cli#build

  If the build succeeds, there should be a signed apk within the same folder, please upload that to the playstore and make sure we ship it with the regular mobile APK.

  Build failures, reinitialization:
  ---------------------------------
  If there are any issues with the build, it is recommended to re initialize the project to get the recommended/latest settings/cahnges. Please run the following command to fix build issues

  `bubblewrap init --manifest=https://simplifi.quicken.com/manifest.json --chromeosonly`

  If you end up re-initializing, please review the changes to build.gradle and twa-manifest json files and make sure version code and version name are set properly.Init command usually resets these two values. Please also make sure that the fingerprint is retained, please add it back if re-initializing removes it, init does remove this as well.

  https://github.com/GoogleChromeLabs/bubblewrap/tree/main/packages/cli#twa-manifestjson-reference
  From docs: "Developers who want to change their application configuration after running init can do so by editing this file then running the update command."

  Please refer to the below links to learn more about TWAs:
  https://github.com/GoogleChromeLabs/bubblewrap/tree/main/packages/cli#bubblewrap-cli
  Bubblewrap CLI documentation: https://github.com/GoogleChromeLabs/bubblewrap/blob/main/packages/cli/README.md
