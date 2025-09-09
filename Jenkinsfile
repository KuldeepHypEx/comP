def startBuildStatus(key, name) {
    sh """curl --request POST \
        --url 'https://api.bitbucket.org/2.0/repositories/quicken/simplifi-mobile/commit/$GIT_COMMIT/statuses/build' \
        --header 'Authorization: Bearer $TOKEN' \
        --header 'Accept: application/json' \
        --header 'Content-Type: application/json' \
        --data '{
            "type": "build",
            "name": "${name}",
            "state": "INPROGRESS",
            "refname": "$BRANCH_NAME",
            "key": "${key}",
            "url": "$BUILD_URL"
        }'
    """
}

def endBuildStatus(key, state) {
    sh """curl --request PUT \
        --url 'https://api.bitbucket.org/2.0/repositories/quicken/simplifi-mobile/commit/$GIT_COMMIT/statuses/build/${key}' \
        --header 'Authorization: Bearer $TOKEN' \
        --header 'Accept: application/json' \
        --header 'Content-Type: application/json' \
        --data '{
            "state": "${state}"
        }'
    """
}

// 10AM UTC is 3AM PDT (2AM PST)
String cron_string = BRANCH_NAME == "master" ? "0 10 * * *" : ""

def nexusGradleCreds() {
    withCredentials([usernamePassword(credentialsId: 'NexusCredentials',
                    usernameVariable: 'NEXUS_USERNAME',
                    passwordVariable: 'NEXUS_PASSWORD')]) {
        sh 'echo "nexus.user=$NEXUS_USERNAME\nnexus.password=$NEXUS_PASSWORD" >> ./sharedKt/gradle.properties'
    }
}

def uploadArtifactNexus(path) {
    withCredentials([usernamePassword(credentialsId: 'NexusCredentials',
                    usernameVariable: 'NEXUS_USERNAME',
                    passwordVariable: 'NEXUS_PASSWORD')]) {
        sh "curl --fail -u $NEXUS_USERNAME:$NEXUS_PASSWORD --upload-file ${path} 'https://nexus.it-quickencs.com/repository/simplifi_mobile_automation_artifacts/${env.BRANCH_NAME}/${path}'"
    }
}

def downloadArtifactNexus(path) {
    withCredentials([usernamePassword(credentialsId: 'NexusCredentials',
                    usernameVariable: 'NEXUS_USERNAME',
                    passwordVariable: 'NEXUS_PASSWORD')]) {
        try {
            sh "curl --fail -u $NEXUS_USERNAME:$NEXUS_PASSWORD -O 'https://nexus.it-quickencs.com/repository/simplifi_mobile_automation_artifacts/${env.BRANCH_NAME}/${path}'"
        } catch(e) {
            // If we cannot get the build for this branch, we'll try getting to for master.
            // This allows us to use whatever the last nightly build was if all we're doing is updating/running automation tests
            sh "curl --fail -u $NEXUS_USERNAME:$NEXUS_PASSWORD -O 'https://nexus.it-quickencs.com/repository/simplifi_mobile_automation_artifacts/master/${path}'"
        }
    }
}

pipeline {
    agent { label 'jenkins-docker-slave-build-1-node23-jdk17' }
    triggers {
      pollSCM('')
      cron(cron_string)
    }

    parameters {
        string(name: 'MAC_AGENT', defaultValue: 'macstd3 || macstd2', description: 'Override the default agent label for this job. Leave unchanged to use the standard agent for this pipeline.')
        booleanParam(name: 'VERIFY', defaultValue: false, description: 'Run verification on branch')
        booleanParam(name: 'BUILD', defaultValue: false, description: 'Trigger a build for this branch')
        booleanParam(name: 'ANDROID', defaultValue: true, description: 'Perform the tasks on android')
        booleanParam(name: 'IOS', defaultValue: true, description: 'Perform the tasks on ios')
        booleanParam(name: 'CLEAN', defaultValue: false, description: 'Clean the workspace before building')
        choice(name: 'VARIANT', choices:['internal', 'nightly', 'dev'], description: 'Which version of the app to build/upload') // TODO: Release eventaully?
        booleanParam(name: 'AUTOMATION', defaultValue: false, description: 'Run tests in lambdatest (check to enable automation params below)' )

        // Automation Params (Used only if AUTOMATION is true)
        string(name: 'MAESTRO_TAGS_QBP_BAT', defaultValue: 'qbp_bat', description: 'Tags for maestro tests (pipe|separated)')
        string(name: 'MAESTRO_TAGS_QBP_SMOKE', defaultValue: 'qbp_smoke', description: 'Tags for maestro tests (pipe|separated)')
        string(name: 'MAESTRO_TAGS_QBP_SMOKE_REPORTS_BUSINESSES', defaultValue: 'qbp_sequence', description: 'Tags for maestro tests (pipe|separated)')
        string(name: 'MAESTRO_TAGS_SIMPLIFI_BAT', defaultValue: 'simplifi_bat', description: 'Tags for maestro tests (pipe|separated)')
        string(name: 'MAESTRO_TAGS_SIMPLIFI_SMOKE', defaultValue: 'simplifi_smoke', description: 'Tags for maestro tests (pipe|separated)')
        string(name: 'MAESTRO_TEST_FOLDER', defaultValue: 'maestro/tests', description: 'Folder containing maestro tests')
    }

    environment {
        CI = '1' // stops lefthook from installing git hooks in CI environment
    }

    stages {
        stage('Initialize Env variables') {
            steps {
                script {
                    env.VERIFY = params.VERIFY?.toBoolean() ? '1' : '0'
                    env.BUILD = params.BUILD?.toBoolean() ? '1' : '0'
                    env.AUTOMATION = params.AUTOMATION?.toBoolean() ? '1' : '0'
                    env.MAESTRO_TAGS_QBP_SMOKE = params.MAESTRO_TAGS_QBP_SMOKE ?: 'qbp_smoke'
                    env.MAESTRO_TAGS_QBP_BAT = params.MAESTRO_TAGS_QBP_BAT ?: 'qbp_bat'
                    env.MAESTRO_TAGS_QBP_SMOKE_REPORTS_BUSINESSES = params.MAESTRO_TAGS_QBP_SMOKE_REPORTS_BUSINESSES ?: 'qbp_sequence'
                    env.MAESTRO_TAGS_SIMPLIFI_BAT = params.MAESTRO_TAGS_SIMPLIFI_BAT ?: 'simplifi_bat'
                    env.MAESTRO_TAGS_SIMPLIFI_SMOKE = params.MAESTRO_TAGS_SIMPLIFI_SMOKE ?: 'simplifi_smoke'
                    env.MAESTRO_TEST_FOLDER = params.MAESTRO_TEST_FOLDER ?: 'maestro/tests'
                }
            }

        }
        stage('Branch Verification') {
            when {
                allOf {
                    triggeredBy('BranchIndexing')
                    not { branch 'master' }
                }
            }
            steps {
                script {
                    env.VERIFY = '1'
                }
            }
        }
        stage('Trigger Internal Build') {
            when {
                allOf {
                    triggeredBy('BranchIndexing')
                    anyOf {
                        branch 'master'
                        expression { env.BRANCH_NAME ==~ /release\/.*/ }
                    }

                }
            }
            steps {
                script {
                    env.VERIFY = '1'
                    env.BUILD = '1'
                }
            }
        }
        stage('Cron Trigger') {
            when {
                triggeredBy 'TimerTrigger'
            }
            steps {
                script {
                    env.BUILD = '1'
                    env.AUTOMATION = '1'
                }

                // Build/release our nightly variant
                build(
                    job: env.JOB_NAME,
                    parameters: [
                        booleanParam(name: 'VERIFY', value: false),
                        string(name: 'VARIANT', value: 'nightly' ),
                        booleanParam(name: 'BUILD', value: true),
                    ],
                    wait: false,
                )
            }
        }
        stage('Auth with bitbucket') {
            steps {
                script {
                    sh 'jq --version || apt update && apt install -y jq'
                    withCredentials([usernamePassword(credentialsId: 'Bitbucket-OAuth-consumer', usernameVariable: 'BITBUCKET_KEY', passwordVariable: 'BITBUCKET_SECRET')]) {
                        env.TOKEN = sh(returnStdout: true, script: 'curl -X POST -u "$BITBUCKET_KEY:$BITBUCKET_SECRET" https://bitbucket.org/site/oauth2/access_token -d grant_type=client_credentials | jq -r ".access_token"').trim()
                    }
                }
            }
        }
        stage('Verify') {
            options {
                timeout(time: 10, unit: 'MINUTES')
            }
            when {
                expression { env.VERIFY == '1' }
            }
            parallel {
                stage('Static Verification') {
                    stages {
                        stage('Install') {
                            steps {
                                sh 'pnpm i --ignore-scripts'
                                sh 'pnpm run licenses'
                            }
                        }
                        stage('Formatting') {
                            steps {
                                startBuildStatus('formatting', 'Formatting')
                                sh 'pnpm biome check src'
                            }
                            post {
                                success {
                                    endBuildStatus('formatting', 'SUCCESSFUL')
                                }
                                failure {
                                    endBuildStatus('formatting', 'FAILED')
                                }
                            }
                        }
                        stage('Lint') {
                            steps {
                                startBuildStatus('lint', 'Lint')
                                sh 'pnpm lint'
                            }
                            post {
                                success {
                                    endBuildStatus('lint', 'SUCCESSFUL')
                                }
                                failure {
                                    endBuildStatus('lint', 'FAILED')
                                }
                            }
                        }
                        stage('Typescript') {
                            steps {
                                startBuildStatus('tsc', 'Typescript')
                                sh 'pnpm tsc'
                            }
                            post {
                                success {
                                    endBuildStatus('tsc', 'SUCCESSFUL')
                                }
                                failure {
                                    endBuildStatus('tsc', 'FAILED')
                                }
                            }
                        }
                    }
                }
                stage('Test') {
                    agent { label params.MAC_AGENT }
                    stages {
                        stage('Jest') {
                            steps {
                                startBuildStatus("jest", "Jest")
                                lock("expensive-task-${env.NODE_NAME}") {
                                    sh 'pnpm i --ignore-scripts'
                                    sh 'pnpm run licenses'
                                    sh 'pnpm test:ci'
                                }
                            }
                            post {
                                success {
                                    endBuildStatus('jest', 'SUCCESSFUL')
                                }
                                failure {
                                    endBuildStatus('jest', 'FAILED')
                                }
                            }
                        }
                        stage('Kmp') {
                            steps {
                                startBuildStatus("kmp", "Kmp Check")
                                nexusGradleCreds()
                                lock("expensive-task-${env.NODE_NAME}") {
                                    retry(3) {
                                        sh 'source ios/.xcode.env; cd sharedKt; ./gradlew check'
                                    }
                                }
                            }
                            post {
                                success {
                                    endBuildStatus('kmp', 'SUCCESSFUL')
                                }
                                failure {
                                    endBuildStatus('kmp', 'FAILED')
                                }
                            }
                        }
                    }
                }
            }
        }
        stage('Build') {
            options {
                timeout(time: 30, unit: 'MINUTES')
            }
            when {
                expression { env.BUILD == '1' }
            }
            environment {
                RCT_NO_LAUNCH_PACKAGER = "1"
                DROPBOX_REFRESH_TOKEN = credentials('DROPBOX_REFRESH_TOKEN')
                DROPBOX_APP_KEY = credentials('DROPBOX_APP_KEY')
                DROPBOX_APP_SECRET = credentials('DROPBOX_APP_SECRET')
                ANDROID_DEBUG_KEYSTORE_PASSWORD = credentials('ANDROID_DEBUG_KEYSTORE_PASSWORD')
                JAVA_HOME = "/Library/Java/JavaVirtualMachines/jdk-17.jdk/Contents/Home"
                ANDROID_HOME = "/Users/administrator/Library/Android/sdk"
                BUILD_TOOLS_PATH = "/Users/administrator/Library/Android/sdk/build-tools/30.0.3"
                KEYSTORE_PATH = "/Users/administrator/Dev_android/Acme.keystore"
                KEYSTORE_KEY_ALIAS = "acme"
                FASTLANE_DISABLE_COLORS = "1"
                DEVELOPER_DIR = "/Applications/Xcode.app/Contents/Developer"
                DROPBOX_ACCESS_TOKEN = """${sh(
                        returnStdout: true,
                        script: 'curl https://api.dropbox.com/oauth2/token -d refresh_token=$DROPBOX_REFRESH_TOKEN -d grant_type=refresh_token -d client_id=$DROPBOX_APP_KEY -d client_secret=$DROPBOX_APP_SECRET | jq -r ".access_token"'
                    )}"""

            }
            parallel {
                stage('Android') {
                    agent { label params.MAC_AGENT }
                    when {
                        expression { params.ANDROID }
                    }
                    options {
                        retry(1)
                    }
                    steps {
                        startBuildStatus("android", 'Android Build')
                        sh 'pnpm i --ignore-scripts'
                        sh 'pnpm run licenses'
                        nexusGradleCreds()
                        lock("expensive-task-${env.NODE_NAME}") {
                            script {
                                if (params.CLEAN) {
                                    sh 'cd android && ./gradlew clean'
                                }
                                switch (params.VARIANT) {
                                    case 'internal':
                                        sh 'bundle exec fastlane android internal_release branch:$BRANCH_NAME'
                                        break
                                    case 'dev':
                                        sh 'bundle exec fastlane android dev_client_build'
                                        break
                                    case 'nightly':
                                        sh 'bundle exec fastlane android nightly_release'
                                        break
                                }
                            }
                        }
                        uploadArtifactNexus("Simplifi.apk")
                    }
                    post {
                        success {
                            endBuildStatus("android", 'SUCCESSFUL')
                            slackSend channel: 'simplifi-mobile-jenkins', color: 'good', tokenCredentialId: 'Jenkins-mobile', message: "Successful Android Build (${params.VARIANT}) ${env.BRANCH_NAME}-${env.BUILD_NUMBER} (<${env.BUILD_URL}|Open>)"
                            script {
                                if (env.BRANCH_NAME.startsWith("release/")) {
                                    slackSend channel: 'simplifi-mobile-releases', color: 'good', tokenCredentialId: 'Jenkins-mobile', message: "Successful Android Build (${params.VARIANT}) ${env.BRANCH_NAME}-${env.BUILD_NUMBER} (<${env.BUILD_URL}|Open>)"
                                }
                            }
                        }
                        failure {
                            endBuildStatus("android", 'FAILED')
                            slackSend channel: 'simplifi-mobile-jenkins', color: 'danger', tokenCredentialId: 'Jenkins-mobile', message: "Failed Android Build (${params.VARIANT}) ${env.BRANCH_NAME}-${env.BUILD_NUMBER} (<${env.BUILD_URL}|Open>)"
                        }
                    }
                }
                stage('iOS') {
                    agent { label params.MAC_AGENT }
                    when {
                        expression { params.IOS }
                    }
                    steps {
                        startBuildStatus("ios", 'iOS Build')
                        sh 'bundle install'
                        nexusGradleCreds()
                        lock("expensive-task-${env.NODE_NAME}") {
                            script {
                                if (params.CLEAN) {
                                    sh 'rm -rf ios/Pods'
                                    sh 'rm -rf ~/Library/Developer/Xcode/DerivedData'
                                }
                                sh 'pnpm i'
                                if (env.AUTOMATION == '1') {
                                    sh 'fastlane ios automation_release'
                                    uploadArtifactNexus("Simplifi.app.zip")
                                } else {
                                    switch (params.VARIANT) {
                                        case 'internal':
                                            sh 'bundle exec fastlane ios internal_release branch:$BRANCH_NAME'
                                            break
                                        case 'dev':
                                            sh 'bundle exec fastlane ios dev_client_build'
                                            break
                                        case 'nightly':
                                            sh 'bundle exec fastlane ios nightly_release'
                                            break
                                    }
                                }
                            }
                        }
                    }
                    post {
                        success {
                            endBuildStatus('ios', 'SUCCESSFUL')
                            slackSend channel: 'simplifi-mobile-jenkins', color: 'good', tokenCredentialId: 'Jenkins-mobile', message: "Successful iOS Build (${params.VARIANT}) ${env.BRANCH_NAME}-${env.BUILD_NUMBER} (<${env.BUILD_URL}|Open>)"
                            script {
                                if (env.BRANCH_NAME.startsWith("release/")) {
                                    slackSend channel: 'simplifi-mobile-releases', color: 'good', tokenCredentialId: 'Jenkins-mobile', message: "Successful iOS Build (${params.VARIANT}) ${env.BRANCH_NAME}-${env.BUILD_NUMBER} (<${env.BUILD_URL}|Open>)"
                                }
                            }
                        }
                        failure {
                            endBuildStatus('ios', 'FAILED')
                            slackSend channel: 'simplifi-mobile-jenkins', color: 'danger', tokenCredentialId: 'Jenkins-mobile', message: "Failed iOS Build (${params.VARIANT}) ${env.BRANCH_NAME}-${env.BUILD_NUMBER} (<${env.BUILD_URL}|Open>)"
                        }
                    }
                }
            }
        }
        stage('E2E Tests') {
            options {
                timeout(time: 7, unit: 'HOURS') // Just in case things go horribly wrong we don't want to hang forever
            }
            environment {
                MAESTRO_API_KEY = credentials('maestro_api_key')
                LAMBDA_TEST_USER = "suchitra.patra"
                LAMBDA_TEST_API_KEY = credentials('lambda_test_api_key')
            }
            when {
                expression { env.AUTOMATION == '1' }
            }
            stages {
                stage("Download HyperExecute") {
                    steps {
                        sh 'curl -o hyperexecute https://downloads.lambdatest.com/hyperexecute/linux/hyperexecute && chmod +x hyperexecute'
                    }
                }
                stage('Android E2E') {
                    when {
                        expression { return params.ANDROID }
                    }
                    steps {
                        downloadArtifactNexus('Simplifi.apk')
                        lock('android-e2e') {
                            catchError(buildResult: 'SUCCESS', stageResult: 'FAILURE') {
                                script {
                                    try {
                                        sh './maestro/uploadApp.sh "https://manual-api.lambdatest.com/app/upload/realDevice" "Simplifi.apk" "SimplifiNightlyAndroid" "maestro/hyperExecuteMaestroAndroid_config.yaml"'
                                    } catch (error) {
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'danger', tokenCredentialId: 'Jenkins-mobile', message: "Failed Uploading Nightly Android Build to Lambda Test (<${env.BUILD_URL}|Open>)"
                                    }
                                    try{
                                        sh "sed -i 's/com\\.quicken\\..*/com.quicken.acme/g' maestro/tests/qbp/utility/createNewDataset.yml"
                                        sh 'sed -i \'/^project:$/ { N; s/\\n  name: .*/\\n  name: ANDROID CLEAR DATASET/; }\' maestro/hyperExecuteMaestroAndroid_config.yaml'
                                        sh "echo -e \"A\\nN\\n${env.MAESTRO_TEST_FOLDER}\\nqbb_reset\\n\" | ./run_maestro_suite_lambda.sh"
                                    }
                                    catch(error)
                                    {
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'danger', tokenCredentialId: 'Jenkins-mobile', message: "Failed Android Clear Dataset (<${env.BUILD_URL}|Open>)"
                                        echo "Error: ${error}"
                                    }
                                    try {
                                        sh "sed -i 's/userName/${env.LAMBDA_TEST_USER}/g' ./run_maestro_suite_lambda.sh"
                                        sh 'sed -i \'/^project:$/ { N; s/\\n  name: .*/\\n  name: ANDROID QBP BAT/; }\' maestro/hyperExecuteMaestroAndroid_config.yaml'
                                        sh "echo -e \"A\\nN\\n${env.MAESTRO_TEST_FOLDER}\\n${env.MAESTRO_TAGS_QBP_BAT}\\n\" | ./run_maestro_suite_lambda.sh"
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'good', tokenCredentialId: 'Jenkins-mobile', message: "Successful Android E2E Test Run (${env.MAESTRO_TAGS_QBP_BAT}) (<${env.BUILD_URL}|Open>)"
                                        } catch (error) {
                                            slackSend channel: 'simplifi-mobile-jenkins', color: 'danger', tokenCredentialId: 'Jenkins-mobile', message: "Failed Android E2E Test Run (${env.MAESTRO_TAGS_QBP_BAT}) (<${env.BUILD_URL}|Open>)"
                                            echo "Error: ${error}"
                                        }
                                    try {

                                        sh "sed -i 's/userName/ ${env.LAMBDA_TEST_USER}/g'   ./run_maestro_suite_lambda.sh"
                                        sh 'sed -i \'/^project:$/ { N; s/\\n  name: .*/\\n  name: ANDROID QBP SMOKE/; }\' maestro/hyperExecuteMaestroAndroid_config.yaml'
                                        sh "echo -e \"A\\nN\\n${env.MAESTRO_TEST_FOLDER}\\n${env.MAESTRO_TAGS_QBP_SMOKE}\\n\" | ./run_maestro_suite_lambda.sh"
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'good', tokenCredentialId: 'Jenkins-mobile', message: "Successful Android E2E Test Run (${env.MAESTRO_TAGS_QBP_SMOKE}) (<${env.BUILD_URL}|Open>)"
                                    } catch (error) {
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'danger', tokenCredentialId: 'Jenkins-mobile', message: "Failed Android E2E Test Run (${env.MAESTRO_TAGS_QBP_SMOKE}) (<${env.BUILD_URL}|Open>)"
                                        echo "Error: ${error}"
                                    }
                                    try {

                                        sh "sed -i 's/userName/ ${env.LAMBDA_TEST_USER}/g'   ./run_maestro_suite_lambda.sh"
                                        sh 'sed -i \'/^project:$/ { N; s/\\n  name: .*/\\n  name: ANDROID QBP SMOKE REPORTS/; }\' maestro/hyperExecuteMaestroAndroid_config.yaml'
                                        sh 'sed -i "s|^concurrency:.*|concurrency: 1|g" maestro/hyperExecuteMaestroAndroid_config.yaml'
                                        sh "echo -e \"A\\nN\\n${env.MAESTRO_TEST_FOLDER}\\n${env.MAESTRO_TAGS_QBP_SMOKE_REPORTS_BUSINESSES}\\n\" | ./run_maestro_suite_lambda.sh"
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'good', tokenCredentialId: 'Jenkins-mobile', message: "Successful Android E2E Test Run (${env.MAESTRO_TAGS_QBP_SMOKE_REPORTS_BUSINESSES}) (<${env.BUILD_URL}|Open>)"
                                    } catch (error) {
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'danger', tokenCredentialId: 'Jenkins-mobile', message: "Failed Android E2E Test Run (${env.MAESTRO_TAGS_QBP_SMOKE_REPORTS_BUSINESSES}) (<${env.BUILD_URL}|Open>)"
                                        echo "Error: ${error}"
                                    }
                                    finally{
                                        sh 'sed -i "s|^concurrency:.*|concurrency: 10|g" maestro/hyperExecuteMaestroAndroid_config.yaml'
                                    }
                                    try {

                                        sh "sed -i 's/userName/ ${env.LAMBDA_TEST_USER}/g'   ./run_maestro_suite_lambda.sh"
                                        sh 'sed -i \'/^project:$/ { N; s/\\n  name: .*/\\n  name: ANDROID SIMPLIFI BAT/; }\' maestro/hyperExecuteMaestroAndroid_config.yaml'
                                        sh "echo -e \"A\\nY\\n${env.MAESTRO_TEST_FOLDER}\\n${env.MAESTRO_TAGS_SIMPLIFI_BAT}\\n\" | ./run_maestro_suite_lambda.sh"
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'good', tokenCredentialId: 'Jenkins-mobile', message: "Successful Android E2E Test Run (${env.MAESTRO_TAGS_SIMPLIFI_BAT}) (<${env.BUILD_URL}|Open>)"
                                    } catch (error) {
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'danger', tokenCredentialId: 'Jenkins-mobile', message: "Failed Android E2E Test Run (${env.MAESTRO_TAGS_SIMPLIFI_BAT}) (<${env.BUILD_URL}|Open>)"
                                        echo "Error: ${error}"
                                    }
                                    try {
                                        sh 'sed -i \'/^project:$/ { N; s/\\n  name: .*/\\n  name: ANDROID SIMPLIFI SEQUENCE/; }\' maestro/hyperExecuteMaestroAndroid.yaml'
                                        sh '''sed -i 's/^appId:.*/appId: com.quicken.acme/' maestro/tests/dashboard_bat/C957863_a_verifyAccountsCardDisplaysUponOpeningADataset.yml'''
                                        sh '''sed -i 's/^  APP_ID: .*/appId: com.quicken.acme/' maestro/tests/dashboard_bat/C957863_a_verifyAccountsCardDisplaysUponOpeningADataset.yml'''
                                        sh "./hyperexecute --user $LAMBDA_TEST_USER --key $LAMBDA_TEST_API_KEY --config maestro/hyperExecuteMaestroAndroid.yaml"
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'good', tokenCredentialId: 'Jenkins-mobile', message: "Successful Android Simplifi Common Dashboard (<${env.BUILD_URL}|Open>)"
                                    } catch (error) {
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'danger', tokenCredentialId: 'Jenkins-mobile', message: "Failed Android  Simplifi Common Dashboard (<${env.BUILD_URL}|Open>)"
                                        echo "Error: ${error}"
                                    }
                                    try {

                                        sh "sed -i 's/userName/ ${env.LAMBDA_TEST_USER}/g'   ./run_maestro_suite_lambda.sh"
                                        sh 'sed -i \'/^project:$/ { N; s/\\n  name: .*/\\n  name: ANDROID SIMPLIFI SMOKE/; }\' maestro/hyperExecuteMaestroAndroid_config.yaml'
                                        sh "echo -e \"A\\nY\\n${env.MAESTRO_TEST_FOLDER}\\n${env.MAESTRO_TAGS_SIMPLIFI_SMOKE}\\n\" | ./run_maestro_suite_lambda.sh"
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'good', tokenCredentialId: 'Jenkins-mobile', message: "Successful Android E2E Test Run (${env.MAESTRO_TAGS_SIMPLIFI_SMOKE}) (<${env.BUILD_URL}|Open>)"
                                    } catch (error) {
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'danger', tokenCredentialId: 'Jenkins-mobile', message: "Failed Android E2E Test Run (${env.MAESTRO_TAGS_SIMPLIFI_SMOKE}) (<${env.BUILD_URL}|Open>)"
                                        echo "Error: ${error}"
                                    }
                                }
                            }
                        }
                    }
                }
                stage('iOS E2E') {
                    when {
                        expression { return params.IOS }
                    }
                    steps {
                        downloadArtifactNexus('Simplifi.app.zip')
                        lock('ios-e2e') {
                            catchError(buildResult: 'SUCCESS', stageResult: 'FAILURE') {
                                script {
                                    try {
                                        sh './maestro/uploadApp.sh "https://manual-api.lambdatest.com/app/upload/virtualDevice" "Simplifi.app.zip" "SimplifiNightlyIOS" "maestro/hyperExecuteMaestroIOS_config.yaml"'
                                    } catch (error) {
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'danger', tokenCredentialId: 'Jenkins-mobile', message: "Failed Uploading Nightly iOS Build to Lambda Test (<${env.BUILD_URL}|Open>)"
                                        throw error
                                    }
                                    try {
                                        sh "sed -i 's/com\\.quicken\\..*/com.quicken.Acme/g' maestro/tests/qbp/utility/createNewDataset.yml"
                                        sh 'sed -i \'/^project:$/ { N; s/\\n  name: .*/\\n  name: IOS CLEAR DATASET/; }\' maestro/hyperExecuteMaestroAndroid_config.yaml'
                                        sh "echo -e \"A\\nN\\n${env.MAESTRO_TEST_FOLDER}\\nqbb_reset\\n\" | ./run_maestro_suite_lambda.sh"
                                    }
                                    catch(error)
                                    {
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'danger', tokenCredentialId: 'Jenkins-mobile', message: "Failed IOS Clear Dataset (<${env.BUILD_URL}|Open>)"
                                        echo "Error: ${error}"
                                    }

                                    try {

                                        sh "sed -i  's/userName/${env.LAMBDA_TEST_USER}/g'   ./run_maestro_suite_lambda.sh"
                                        sh 'sed -i \'/^project:$/ { N; s/\\n  name: .*/\\n  name: IOS QBP BAT/; }\' maestro/hyperExecuteMaestroIOS_config.yaml'
                                        sh "echo -e \"I\\nN\\n${env.MAESTRO_TEST_FOLDER}\\n${env.MAESTRO_TAGS_QBP_BAT}\\n\" | ./run_maestro_suite_lambda.sh"
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'good', tokenCredentialId: 'Jenkins-mobile', message: "Successful IOS E2E Test Run (${env.MAESTRO_TAGS_QBP_BAT}) (<${env.BUILD_URL}|Open>)"
                                    } catch (error) {
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'danger', tokenCredentialId: 'Jenkins-mobile', message: "Failed IOS E2E Test Run (${env.MAESTRO_TAGS_QBP_BAT}) (<${env.BUILD_URL}|Open>)"
                                        echo "Error: ${error}"
                                    }
                                    try {

                                        sh "sed -i 's/userName/${env.LAMBDA_TEST_USER}/g'   ./run_maestro_suite_lambda.sh"
                                        sh 'sed -i \'/^project:$/ { N; s/\\n  name: .*/\\n  name: IOS QBP SMOKE/; }\' maestro/hyperExecuteMaestroIOS_config.yaml'
                                        sh "echo -e \"I\\nN\\n${env.MAESTRO_TEST_FOLDER}\\n${env.MAESTRO_TAGS_QBP_SMOKE}\\n\" | ./run_maestro_suite_lambda.sh"
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'good', tokenCredentialId: 'Jenkins-mobile', message: "Successful iOS E2E Test Run (${env.MAESTRO_TAGS_QBP_SMOKE}) (<${env.BUILD_URL}|Open>)"
                                    } catch (error) {
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'danger', tokenCredentialId: 'Jenkins-mobile', message: "Failed iOS E2E Test Run (${env.MAESTRO_TAGS_QBP_SMOKE}) (<${env.BUILD_URL}|Open>)"
                                        echo "Error: ${error}"
                                    }

                                    try {

                                        sh "sed -i 's/userName/ ${env.LAMBDA_TEST_USER}/g'   ./run_maestro_suite_lambda.sh"
                                        sh 'sed -i \'/^project:$/ { N; s/\\n  name: .*/\\n  name: IOS QBP SMOKE /; }\' maestro/hyperExecuteMaestroIOS_config.yaml'
                                        sh 'sed -i "s|^concurrency:.*|concurrency: 1|g" maestro/hyperExecuteMaestroIOS_config.yaml'
                                        sh "echo -e \"I\\nN\\n${env.MAESTRO_TEST_FOLDER}\\n${env.MAESTRO_TAGS_QBP_SMOKE_REPORTS_BUSINESSES}\\n\" | ./run_maestro_suite_lambda.sh"
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'good', tokenCredentialId: 'Jenkins-mobile', message: "Successful IOS E2E Test Run (${env.MAESTRO_TAGS_QBP_SMOKE_REPORTS_BUSINESSES}) (<${env.BUILD_URL}|Open>)"
                                    } catch (error) {
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'danger', tokenCredentialId: 'Jenkins-mobile', message: "Failed IOS E2E Test Run (${env.MAESTRO_TAGS_QBP_SMOKE_REPORTS_BUSINESSES}) (<${env.BUILD_URL}|Open>)"
                                        echo "Error: ${error}"
                                    } finally{
                                        sh 'sed -i "s|^concurrency:.*|concurrency: 10|g" maestro/hyperExecuteMaestroIOS_config.yaml'
                                    }

                                    try {
                                        sh "sed -i 's/userName/ ${env.LAMBDA_TEST_USER}/g'   ./run_maestro_suite_lambda.sh"
                                        sh 'sed -i \'/^project:$/ { N; s/\\n  name: .*/\\n  name: IOS SIMPLIFI BAT/; }\' maestro/hyperExecuteMaestroIOS_config.yaml'
                                        sh "echo -e \"I\\nY\\n${env.MAESTRO_TEST_FOLDER}\\n${env.MAESTRO_TAGS_SIMPLIFI_BAT}\\n\" | ./run_maestro_suite_lambda.sh"
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'good', tokenCredentialId: 'Jenkins-mobile', message: "Successfull IOS  Simplifi Common Dashboard (${env.MAESTRO_TAGS_SIMPLIFI_BAT}) (<${env.BUILD_URL}|Open>)"
                                    } catch (error) {
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'danger', tokenCredentialId: 'Jenkins-mobile', message: "Failed IOS  Simplifi Common Dashboard (${env.MAESTRO_TAGS_SIMPLIFI_BAT}) (<${env.BUILD_URL}|Open>)"
                                        echo "Error: ${error}"
                                    }

                                    try {
                                        sh 'sed -i \'/^project:$/ { N; s/\\n  name: .*/\\n  name: IOS SIMPLIFI SEQUENCE/; }\' maestro/hyperExecuteMaestroIOS.yaml'
                                        sh '''sed -i 's/^appId:.*/appId: com.quicken.Acme/' maestro/tests/dashboard_bat/C957863_a_verifyAccountsCardDisplaysUponOpeningADataset.yml'''
                                        sh '''sed -i 's/^  APP_ID: .*/appId: com.quicken.Acme/' maestro/tests/dashboard_bat/C957863_a_verifyAccountsCardDisplaysUponOpeningADataset.yml'''
                                        sh "./hyperexecute --user $LAMBDA_TEST_USER --key $LAMBDA_TEST_API_KEY --config maestro/hyperExecuteMaestroIOS.yaml"
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'good', tokenCredentialId: 'Jenkins-mobile', message: "Successful iOS Nightly E2E Test Run (<${env.BUILD_URL}|Open>)"
                                    } catch (error) {
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'danger', tokenCredentialId: 'Jenkins-mobile', message: "Failed iOS Nightly E2E Test Run (<${env.BUILD_URL}|Open>)"
                                        echo "Error: ${error}"
                                    }

                                    try {

                                        sh "sed -i 's/userName/ ${env.LAMBDA_TEST_USER}/g'   ./run_maestro_suite_lambda.sh"
                                        sh 'sed -i \'/^project:$/ { N; s/\\n  name: .*/\\n  name: IOS SIMPLIFI SMOKE/; }\' maestro/hyperExecuteMaestroIOS_config.yaml'
                                        sh "echo -e \"I\\nY\\n${env.MAESTRO_TEST_FOLDER}\\n${env.MAESTRO_TAGS_SIMPLIFI_SMOKE}\\n\" | ./run_maestro_suite_lambda.sh"
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'good', tokenCredentialId: 'Jenkins-mobile', message: "Successful IOS E2E Test Run (${env.MAESTRO_TAGS_SIMPLIFI_SMOKE}) (<${env.BUILD_URL}|Open>)"
                                    } catch (error) {
                                        slackSend channel: 'simplifi-mobile-jenkins', color: 'danger', tokenCredentialId: 'Jenkins-mobile', message: "Failed IOS E2E Test Run (${env.MAESTRO_TAGS_SIMPLIFI_SMOKE}) (<${env.BUILD_URL}|Open>)"
                                        echo "Error: ${error}"
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
