const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Need the service role key to bypass RLS and update user metadata
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("❌ Missing EXPO_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env");
  console.log("Please get your Service Role Key from the Supabase Dashboard -> Project Settings -> API");
  console.log("Add it to your .env file as SUPABASE_SERVICE_ROLE_KEY=your_service_role_key");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function verifyUser(email) {
  if (!email) {
    console.error("❌ Please provide an email address.");
    console.log("Usage: node scripts/verify-user.js <user-email>");
    process.exit(1);
  }

  console.log(`🔍 Looking up user with email: ${email}...`);
  
  try {
    // 1. Fetch all users (Service Role Key allows this)
    const { data: usersData, error: listError } = await supabase.auth.admin.listUsers();
    
    if (listError) throw listError;
    
    // 2. Find the user by email
    const user = usersData.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!user) {
      console.error(`❌ User not found with email: ${email}`);
      process.exit(1);
    }

    console.log(`✅ Found user: ${user.id}`);
    console.log(`⏳ Adding verification badge...`);

    // 3. Update their metadata
    const { data, error } = await supabase.auth.admin.updateUserById(
      user.id,
      { 
        user_metadata: { 
          ...user.user_metadata, 
          is_early_adopter: true 
        } 
      }
    );

    if (error) throw error;

    console.log(`🎉 Success! User ${email} has been verified and given the Early Adopter badge.`);
  } catch (err) {
    console.error("❌ Error verifying user:", err.message);
  }
}

const args = process.argv.slice(2);
const emailToVerify = args[0];

verifyUser(emailToVerify);
