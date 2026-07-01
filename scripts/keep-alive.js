const projectRef = process.env.SUPABASE_PROJECT_REF;
const anonKey = process.env.SUPABASE_ANON_KEY;

async function ping() {
  const url = `https://${projectRef}.supabase.co/rest/v1/_health?select=id&limit=1`;
  const res = await fetch(url, {
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
    },
  });

  if (!res.ok) {
    console.error(`Ping failed: ${res.status} ${res.statusText}`);
    process.exit(1);
  }

  console.log(`Ping succeeded: ${res.status}`);
}

ping();