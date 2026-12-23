// Jenkins pipeline (Declarative syntax).
// Needs: the NodeJS plugin with a tool named "node22" configured in Jenkins,
// and the JUnit plugin to show test results.
pipeline {
    agent any

    options {
        timeout(time: 30, unit: 'MINUTES')
        disableConcurrentBuilds()
    }

    triggers {
        // Runs once a day, somewhere between 03:00 and 04:00 server time.
        cron('H 3 * * *')
    }

    tools {
        nodejs 'node22'
    }

    environment {
        CI = 'true'
    }

    stages {
        stage('Install') {
            steps {
                sh 'npm ci'
                sh 'npx playwright install --with-deps chromium'
            }
        }

        stage('Type-check') {
            steps {
                sh 'npm run typecheck'
            }
        }

        stage('Test') {
            steps {
                sh 'npm test'
            }
        }
    }

    post {
        always {
            junit allowEmptyResults: true, testResults: 'test-results/junit.xml'
            archiveArtifacts artifacts: 'playwright-report/**', allowEmptyArchive: true
        }
    }
}
