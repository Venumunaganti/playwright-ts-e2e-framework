// Jenkins pipeline (Declarative syntax).
// Needs: the NodeJS plugin with a tool named "node22" and the JUnit plugin.
// DB tests: set DB_ENABLED to 'true' in the job's environment, and point DB_HOST
// at a reachable SQL Server. Left at 'false' they are skipped.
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
        DB_ENABLED = 'false'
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

        stage('Playwright tests') {
            steps {
                sh 'npm test'
            }
        }

        stage('Postman (Newman)') {
            steps {
                sh 'npm run test:postman'
            }
        }
    }

    post {
        always {
            junit allowEmptyResults: true, testResults: 'test-results/*.xml'
            archiveArtifacts artifacts: 'playwright-report/**', allowEmptyArchive: true
        }
    }
}
