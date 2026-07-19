const mongoose = require('mongoose');

const uri1 = 'mongodb://mohitkumarsolanki25112005_db_user:Hi5YNPME93Ydmw83@ac-h5xefgw-shard-00-00.dwrmu6p.mongodb.net:27017,ac-h5xefgw-shard-00-02.dwrmu6p.mongodb.net:27017,ac-h5xefgw-shard-00-01.dwrmu6p.mongodb.net:27017/sbms?ssl=true&replicaSet=atlas-11lhuc-shard-0&authSource=admin&appName=Cluster0';
const uri2 = 'mongodb+srv://mohitkumarsolanki25112005_db_user:Hi5YNPME93Ydmw83@cluster0.dwrmu6p.mongodb.net/sbms?retryWrites=true&w=majority';
const uri3 = 'mongodb+srv://mohitkumarsolanki25112005_db_user:Hi5YNPME93Ydmw83@ac-h5xefgw-shard-00-00.dwrmu6p.mongodb.net/sbms?retryWrites=true&w=majority';

async function test() {
  console.log('Testing URI 1...');
  try {
    await mongoose.connect(uri1);
    console.log('URI 1 Success!');
    await mongoose.disconnect();
    return;
  } catch (err) {
    console.error('URI 1 Failed:', err.message);
  }

  console.log('Testing URI 2...');
  try {
    await mongoose.connect(uri2);
    console.log('URI 2 Success!');
    await mongoose.disconnect();
    return;
  } catch (err) {
    console.error('URI 2 Failed:', err.message);
  }

  console.log('Testing URI 3...');
  try {
    await mongoose.connect(uri3);
    console.log('URI 3 Success!');
    await mongoose.disconnect();
    return;
  } catch (err) {
    console.error('URI 3 Failed:', err.message);
  }
}

test();
