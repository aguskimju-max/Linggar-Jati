import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import type { LeadSubmission } from '../types/k3';
import { leadToSpreadsheetRow, SPREADSHEET_HEADERS } from '../utils/k3Logic';

export const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'] as const;

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
for (const scope of SCOPES) {
  provider.addScope(scope);
}
provider.setCustomParameters({ prompt: 'select_account' });

let isSigningIn = false;
let cachedAccessToken: string | null = null;

export function initGoogleSheetsAuth(
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.();
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure?.();
    }
  });
}

export async function googleSheetsSignIn(): Promise<{ user: User; accessToken: string }> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Gagal mendapatkan token akses Google Sheets. Silakan coba masuk kembali.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
}

export async function googleSheetsSignOut(): Promise<void> {
  await auth.signOut();
  cachedAccessToken = null;
}

export function getCachedGoogleToken(): string | null {
  return cachedAccessToken;
}


export interface SpreadsheetMetadata {
  spreadsheetId: string;
  spreadsheetTitle: string;
  sheetName: string;
  spreadsheetUrl: string;
}

export async function fetchSpreadsheetMetadata(
  accessToken: string,
  spreadsheetId: string
): Promise<SpreadsheetMetadata> {
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId.trim()
    )}?fields=spreadsheetId,spreadsheetUrl,properties.title,sheets.properties.title`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gagal mengakses Google Spreadsheet (${res.status}): ${errText}`);
  }
  const json = (await res.json()) as {
    spreadsheetId: string;
    spreadsheetUrl: string;
    properties?: { title?: string };
    sheets?: Array<{ properties?: { title?: string } }>;
  };
  const firstSheet = json.sheets?.[0]?.properties?.title;
  if (!firstSheet) {
    throw new Error('Tab sheet tidak ditemukan pada Spreadsheet.');
  }
  return {
    spreadsheetId: json.spreadsheetId,
    spreadsheetTitle: json.properties?.title || 'Spreadsheet Konsultasi',
    sheetName: firstSheet,
    spreadsheetUrl: json.spreadsheetUrl,
  };
}

export async function createLinggarJatiSpreadsheet(
  accessToken: string,
  title = 'Rekap Konsultasi & Pendaftaran — PT. Linggar Jati Indonesia'
): Promise<SpreadsheetMetadata> {
  const sheetTitle = 'Rekap Konsultasi';
  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title },
      sheets: [{ properties: { title: sheetTitle } }],
    }),
  });
  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Gagal membuat Google Spreadsheet (${createRes.status}): ${errText}`);
  }
  const created = (await createRes.json()) as {
    spreadsheetId: string;
    spreadsheetUrl: string;
    properties?: { title?: string };
  };

  // Write header row including Nama PIC
  const range = `${encodeURIComponent(sheetTitle)}!A1:L1`;
  await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${created.spreadsheetId}/values/${range}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: [[...SPREADSHEET_HEADERS]] }),
    }
  );

  return {
    spreadsheetId: created.spreadsheetId,
    spreadsheetTitle: created.properties?.title || title,
    sheetName: sheetTitle,
    spreadsheetUrl: created.spreadsheetUrl,
  };
}

export async function syncLeadsToGoogleSheet(
  accessToken: string,
  spreadsheetId: string,
  leadsToSync: LeadSubmission[]
): Promise<{ metadata: SpreadsheetMetadata; appendedCount: number }> {
  const metadata = await fetchSpreadsheetMetadata(accessToken, spreadsheetId);
  const sheetRef = metadata.sheetName;

  // Check if header row already exists
  const headerCheckRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${metadata.spreadsheetId}/values/${encodeURIComponent(
      `${sheetRef}!A1:L1`
    )}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (headerCheckRes.ok) {
    const headerJson = (await headerCheckRes.json()) as { values?: string[][] };
    if (!headerJson.values || headerJson.values.length === 0) {
      await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${metadata.spreadsheetId}/values/${encodeURIComponent(
          `${sheetRef}!A1:L1`
        )}?valueInputOption=USER_ENTERED`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ values: [[...SPREADSHEET_HEADERS]] }),
        }
      );
    }
  }

  if (leadsToSync.length === 0) {
    return { metadata, appendedCount: 0 };
  }

  const rows = leadsToSync.map((lead) => leadToSpreadsheetRow(lead));
  const appendRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${metadata.spreadsheetId}/values/${encodeURIComponent(
      `${sheetRef}!A:L`
    )}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: rows }),
    }
  );
  if (!appendRes.ok) {
    const errText = await appendRes.text();
    throw new Error(`Gagal menambahkan baris ke Google Sheets (${appendRes.status}): ${errText}`);
  }

  return { metadata, appendedCount: rows.length };
}
