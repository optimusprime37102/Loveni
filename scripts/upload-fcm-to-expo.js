/**
 * One-shot: upload local fcm-service-account.json to Expo FCM V1 credentials.
 * Uses the logged-in Expo session from ~/.expo/state.json.
 */
const fs = require('fs');
const path = require('path');

const PROJECT_ID = 'bcde4b9b-6686-4cf3-9bf6-d4ef4bef1398';
const APP_IDENTIFIER = 'com.loveni.app';
const KEY_PATH = path.join(__dirname, '..', 'fcm-service-account.json');

const state = JSON.parse(
  fs.readFileSync(path.join(process.env.USERPROFILE, '.expo', 'state.json'), 'utf8')
);
const sessionSecret = state.auth?.sessionSecret;
if (!sessionSecret) {
  console.error('No Expo session. Run: npx eas-cli@latest login');
  process.exit(1);
}
if (!fs.existsSync(KEY_PATH)) {
  console.error('Missing', KEY_PATH);
  process.exit(1);
}

async function gql(query, variables) {
  const res = await fetch('https://api.expo.dev/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'expo-session': sessionSecret,
    },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(json.errors.map((e) => e.message).join('; '));
  }
  return json.data;
}

(async () => {
  const data = await gql(
    `
    query ($id: String!) {
      app {
        byId(appId: $id) {
          id
          fullName
          ownerAccount { id name }
          androidAppCredentials(filter: { applicationIdentifier: "com.loveni.app" }) {
            id
            applicationIdentifier
            googleServiceAccountKeyForFcmV1 { id }
          }
        }
      }
    }
  `,
    { id: PROJECT_ID }
  );

  const app = data.app.byId;
  console.log('app', app.fullName, app.id);
  console.log('account', app.ownerAccount.name);

  let creds = app.androidAppCredentials?.[0];
  console.log(
    'existing_creds',
    creds ? creds.id : 'none',
    'fcmV1',
    Boolean(creds?.googleServiceAccountKeyForFcmV1)
  );

  if (!creds) {
    const created = await gql(
      `
      mutation (
        $appId: ID!
        $applicationIdentifier: String!
        $androidAppCredentialsInput: AndroidAppCredentialsInput!
      ) {
        androidAppCredentials {
          createAndroidAppCredentials(
            appId: $appId
            applicationIdentifier: $applicationIdentifier
            androidAppCredentialsInput: $androidAppCredentialsInput
          ) {
            id
            applicationIdentifier
          }
        }
      }
    `,
      {
        appId: app.id,
        applicationIdentifier: APP_IDENTIFIER,
        androidAppCredentialsInput: {},
      }
    );
    creds = created.androidAppCredentials.createAndroidAppCredentials;
    console.log('created_creds', creds.id);
  }

  const credential = fs.readFileSync(KEY_PATH, 'utf8');
  const uploaded = await gql(
    `
    mutation ($androidAppCredentialsId: String!, $credential: String!) {
      androidAppCredentials {
        createFcmV1Credential(
          androidAppCredentialsId: $androidAppCredentialsId
          credential: $credential
        ) {
          id
          googleServiceAccountKeyForFcmV1 { id }
        }
      }
    }
  `,
    {
      androidAppCredentialsId: creds.id,
      credential,
    }
  );

  const result = uploaded.androidAppCredentials.createFcmV1Credential;
  if (!result?.googleServiceAccountKeyForFcmV1?.id) {
    throw new Error('Upload returned no FCM V1 key id');
  }
  console.log('upload_ok key=', result.googleServiceAccountKeyForFcmV1.id);
})().catch((e) => {
  console.error('FAIL', e.message);
  process.exit(1);
});
