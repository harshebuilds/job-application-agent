import mongoose from "mongoose";
import { connectDb } from "../src/db.js";
import { Application } from "../src/models/Application.js";
import { Resume } from "../src/models/Resume.js";

await connectDb();
const owner = "test-owner";

await Resume.findOneAndUpdate(
  { owner_id: owner },
  {
    owner_id: owner,
    profile: {
      name: "Jane Doe",
      skills: ["Node.js"],
      experience: [],
      projects: [],
      education: [],
    },
  },
  { upsert: true },
);

const app = await Application.create({
  owner_id: owner,
  job_description: "Test JD",
  role_title: "Dev",
  company: "Acme",
});
console.log("created:", app._id.toString(), "status:", app.status);

try {
  await Application.create({
    owner_id: owner,
    job_description: "x",
    status: "banana",
  });
} catch (e) {
  console.log("rejected:", e.message);
}

console.log("count:", (await Application.find({ owner_id: owner })).length);

// Comment these two lines out first to look at the data in Atlas, then put them back.
await Application.deleteMany({ owner_id: owner });
await Resume.deleteMany({ owner_id: owner });

await mongoose.disconnect();
