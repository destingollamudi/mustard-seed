import express, { type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
process.loadEnvFile('.env');

const TransactionSchema = z.object({
  id: z.string().min(1),
  date: z.iso.date(),
  description: z.string().min(1),
  amountCents: z.int(),
  pending: z.boolean()
});

type Transaction = z.infer<typeof TransactionSchema>;

const CreateTransactionSchema = TransactionSchema.omit({ id: true });

const exampleTransactions: Transaction[] = [
  { id: "1", date: "2026-10-01", description: "Publix Store #67", amountCents: -6842, pending: false },
  { id: "2", date: "2026-10-01", description: "Starbucks #1024", amountCents: -625, pending: false },
  { id: "3", date: "2026-10-02", description: "Shell Oil #4821", amountCents: -4238, pending: false },
  { id: "4", date: "2026-10-02", description: "Netflix.com", amountCents: -1599, pending: false },
  { id: "5", date: "2026-10-03", description: "Chick-fil-A", amountCents: -1245, pending: false },
  { id: "6", date: "2026-10-03", description: "Amazon Marketplace", amountCents: -4599, pending: false },
  { id: "7", date: "2026-10-04", description: "Walmart Supercenter", amountCents: -8234, pending: false },
  { id: "8", date: "2026-10-04", description: "Chase Credit Card Payment", amountCents: -25000, pending: false },
  { id: "9", date: "2026-10-05", description: "DELOITTE CONSULTING LLP", amountCents: 269230, pending: false },
  { id: "10", date: "2026-10-05", description: "Uber Technologies", amountCents: -1845, pending: false },
  { id: "11", date: "2026-10-06", description: "Chipotle Mexican Grill", amountCents: -1456, pending: false },
  { id: "12", date: "2026-10-06", description: "Publix Store #67", amountCents: -5623, pending: false },
  { id: "13", date: "2026-10-07", description: "Planet Fitness", amountCents: -2499, pending: false },
  { id: "14", date: "2026-10-07", description: "Apple.com/Bill", amountCents: -999, pending: false },
  { id: "15", date: "2026-10-08", description: "Circle K #1842", amountCents: -3578, pending: false },
  { id: "16", date: "2026-10-08", description: "Panera Bread", amountCents: -1325, pending: false },
  { id: "17", date: "2026-10-09", description: "Amazon Prime", amountCents: -1499, pending: false },
  { id: "18", date: "2026-10-09", description: "Target Store #1284", amountCents: -7234, pending: false },
  { id: "19", date: "2026-10-10", description: "Rent Payment", amountCents: -100000, pending: false },
  { id: "20", date: "2026-10-10", description: "Chick-fil-A", amountCents: -987, pending: false },
  { id: "21", date: "2026-10-11", description: "Publix Store #67", amountCents: -4821, pending: false },
  { id: "22", date: "2026-10-11", description: "Shell Oil #4821", amountCents: -4210, pending: false },
  { id: "23", date: "2026-10-12", description: "Spotify USA", amountCents: -1199, pending: false },
  { id: "24", date: "2026-10-12", description: "McDonald's #2841", amountCents: -845, pending: false },
  { id: "25", date: "2026-10-13", description: "Home Depot", amountCents: -6432, pending: false },
  { id: "26", date: "2026-10-13", description: "Uber Eats", amountCents: -2845, pending: false },
  { id: "27", date: "2026-10-14", description: "Publix Store #67", amountCents: -7654, pending: false },
  { id: "28", date: "2026-10-14", description: "Dunkin Donuts", amountCents: -675, pending: false },
  { id: "29", date: "2026-10-15", description: "DELOITTE CONSULTING LLP", amountCents: 269230, pending: false },
  { id: "30", date: "2026-10-15", description: "T-Mobile AutoPay", amountCents: -6500, pending: false },
  { id: "31", date: "2026-10-16", description: "Amazon Marketplace", amountCents: -3245, pending: false },
  { id: "32", date: "2026-10-16", description: "Chick-fil-A", amountCents: -1456, pending: false },
  { id: "33", date: "2026-10-17", description: "Wawa #5231", amountCents: -3824, pending: false },
  { id: "34", date: "2026-10-17", description: "Publix Store #67", amountCents: -6234, pending: false },
  { id: "35", date: "2026-10-18", description: "Disney Plus", amountCents: -1599, pending: false },
  { id: "36", date: "2026-10-18", description: "Chipotle Mexican Grill", amountCents: -1623, pending: false },
  { id: "37", date: "2026-10-19", description: "Shell Oil #4821", amountCents: -4567, pending: false },
  { id: "38", date: "2026-10-19", description: "Amazon Marketplace", amountCents: -7856, pending: false },
  { id: "39", date: "2026-10-20", description: "Publix Store #67", amountCents: -5432, pending: false },
  { id: "40", date: "2026-10-20", description: "Five Guys", amountCents: -1875, pending: false },
  { id: "41", date: "2026-10-21", description: "Electric Utility Payment", amountCents: -12456, pending: false },
  { id: "42", date: "2026-10-21", description: "Starbucks #1024", amountCents: -725, pending: false },
  { id: "43", date: "2026-10-22", description: "Walmart Supercenter", amountCents: -9234, pending: false },
  { id: "44", date: "2026-10-22", description: "Uber Technologies", amountCents: -1645, pending: false },
  { id: "45", date: "2026-10-23", description: "Publix Store #67", amountCents: -4321, pending: false },
  { id: "46", date: "2026-10-23", description: "Chick-fil-A", amountCents: -1125, pending: false },
  { id: "47", date: "2026-10-24", description: "Costco Wholesale", amountCents: -14567, pending: false },
  { id: "48", date: "2026-10-24", description: "Shell Oil #4821", amountCents: -3890, pending: false },
  { id: "49", date: "2026-10-25", description: "Hulu", amountCents: -1799, pending: false },
  { id: "50", date: "2026-10-25", description: "Amazon Marketplace", amountCents: -2456, pending: false },
  { id: "51", date: "2026-10-26", description: "Publix Store #67", amountCents: -6543, pending: false },
  { id: "52", date: "2026-10-26", description: "Panera Bread", amountCents: -1545, pending: false },
  { id: "53", date: "2026-10-27", description: "CVS Pharmacy", amountCents: -2345, pending: false },
  { id: "54", date: "2026-10-27", description: "Wawa #5231", amountCents: -4567, pending: false },
  { id: "55", date: "2026-10-28", description: "Publix Store #67", amountCents: -5432, pending: false },
  { id: "56", date: "2026-10-28", description: "McDonald's #2841", amountCents: -945, pending: false },
  { id: "57", date: "2026-10-29", description: "Amazon Marketplace", amountCents: -6543, pending: false },
  { id: "58", date: "2026-10-29", description: "Shell Oil #4821", amountCents: -4234, pending: false },
  { id: "59", date: "2026-10-30", description: "Publix Store #67", amountCents: -7234, pending: false },
  { id: "60", date: "2026-10-30", description: "Chipotle Mexican Grill", amountCents: -1435, pending: false },
  { id: "61", date: "2026-10-31", description: "Target Store #1284", amountCents: -8934, pending: false },
  { id: "62", date: "2026-10-31", description: "Starbucks #1024", amountCents: -625, pending: false },

  { id: "63", date: "2026-11-01", description: "Rent Payment", amountCents: -100000, pending: false },
  { id: "64", date: "2026-11-01", description: "Publix Store #67", amountCents: -6234, pending: false },
  { id: "65", date: "2026-11-02", description: "Shell Oil #4821", amountCents: -4321, pending: false },
  { id: "66", date: "2026-11-02", description: "Netflix.com", amountCents: -1599, pending: false },
  { id: "67", date: "2026-11-03", description: "Chick-fil-A", amountCents: -1245, pending: false },
  { id: "68", date: "2026-11-03", description: "Amazon Marketplace", amountCents: -4599, pending: false },
  { id: "69", date: "2026-11-04", description: "Walmart Supercenter", amountCents: -8234, pending: false },
  { id: "70", date: "2026-11-04", description: "Chase Credit Card Payment", amountCents: -25000, pending: false },
  { id: "71", date: "2026-11-05", description: "DELOITTE CONSULTING LLP", amountCents: 269230, pending: false },
  { id: "72", date: "2026-11-05", description: "Uber Technologies", amountCents: -1845, pending: false },
  { id: "73", date: "2026-11-06", description: "Chipotle Mexican Grill", amountCents: -1456, pending: false },
  { id: "74", date: "2026-11-06", description: "Publix Store #67", amountCents: -5623, pending: false },
  { id: "75", date: "2026-11-07", description: "Planet Fitness", amountCents: -2499, pending: false },
  { id: "76", date: "2026-11-07", description: "Apple.com/Bill", amountCents: -999, pending: false },
  { id: "77", date: "2026-11-08", description: "Circle K #1842", amountCents: -3578, pending: false },
  { id: "78", date: "2026-11-08", description: "Panera Bread", amountCents: -1325, pending: false },
  { id: "79", date: "2026-11-09", description: "Amazon Prime", amountCents: -1499, pending: false },
  { id: "80", date: "2026-11-09", description: "Target Store #1284", amountCents: -7234, pending: false },
  { id: "81", date: "2026-11-10", description: "Jenni's Store #67", amountCents: -624, pending: true },
  { id: "82", date: "2026-11-10", description: "Chick-fil-A", amountCents: -987, pending: false },
  { id: "83", date: "2026-11-11", description: "Publix Store #67", amountCents: -4821, pending: false },
  { id: "84", date: "2026-11-11", description: "Shell Oil #4821", amountCents: -4210, pending: false },
  { id: "85", date: "2026-11-12", description: "Spotify USA", amountCents: -1199, pending: false },
  { id: "86", date: "2026-11-12", description: "DELOITTE CONSULTING LLP", amountCents: 202826, pending: false },
  { id: "87", date: "2026-11-13", description: "Publix Store #67", amountCents: -1425, pending: true },
  { id: "88", date: "2026-11-13", description: "McDonald's #2841", amountCents: -845, pending: false },
  { id: "89", date: "2026-11-14", description: "Home Depot", amountCents: -6432, pending: false },
  { id: "90", date: "2026-11-14", description: "Uber Eats", amountCents: -2845, pending: false },
  { id: "91", date: "2026-11-15", description: "DELOITTE CONSULTING LLP", amountCents: 269230, pending: false },
  { id: "92", date: "2026-11-15", description: "T-Mobile AutoPay", amountCents: -6500, pending: false },
  { id: "93", date: "2026-11-16", description: "Amazon Marketplace", amountCents: -3245, pending: false },
  { id: "94", date: "2026-11-16", description: "Chick-fil-A", amountCents: -1456, pending: false },
  { id: "95", date: "2026-11-17", description: "Wawa #5231", amountCents: -3824, pending: false },
  { id: "96", date: "2026-11-17", description: "Publix Store #67", amountCents: -6234, pending: false },
  { id: "97", date: "2026-11-18", description: "Disney Plus", amountCents: -1599, pending: false },
  { id: "98", date: "2026-11-18", description: "Chipotle Mexican Grill", amountCents: -1623, pending: false },
  { id: "99", date: "2026-11-19", description: "Shell Oil #4821", amountCents: -4567, pending: false },
  { id: "100", date: "2026-11-19", description: "Amazon Marketplace", amountCents: -7856, pending: false },
  { id: "101", date: "2026-11-20", description: "Publix Store #67", amountCents: -5432, pending: false },
  { id: "102", date: "2026-11-20", description: "Five Guys", amountCents: -1875, pending: false },
  { id: "103", date: "2026-11-21", description: "Electric Utility Payment", amountCents: -12456, pending: false },
  { id: "104", date: "2026-11-21", description: "Starbucks #1024", amountCents: -725, pending: false },
  { id: "105", date: "2026-11-22", description: "Walmart Supercenter", amountCents: -9234, pending: false },
  { id: "106", date: "2026-11-22", description: "Uber Technologies", amountCents: -1645, pending: false },
  { id: "107", date: "2026-11-23", description: "Publix Store #67", amountCents: -4321, pending: false },
  { id: "108", date: "2026-11-23", description: "Chick-fil-A", amountCents: -1125, pending: true },
  { id: "109", date: "2026-11-23", description: "Shell Oil #4821", amountCents: -4218, pending: true },
  { id: "110", date: "2026-11-23", description: "Amazon Marketplace", amountCents: -3499, pending: true },

  { id: "111", date: "2026-10-01", description: "Transfer from Savings", amountCents: 50000, pending: false },
  { id: "112", date: "2026-10-03", description: "Venmo Payment to Alex", amountCents: -3500, pending: false },
  { id: "113", date: "2026-10-04", description: "Venmo Payment from John", amountCents: 2500, pending: false },
  { id: "114", date: "2026-10-06", description: "Church Donation", amountCents: -5000, pending: false },
  { id: "115", date: "2026-10-08", description: "Orlando Water Utilities", amountCents: -4567, pending: false },
  { id: "116", date: "2026-10-10", description: "Zelle Payment to Family", amountCents: -30000, pending: false },
  { id: "117", date: "2026-10-12", description: "CVS Pharmacy", amountCents: -1845, pending: false },
  { id: "118", date: "2026-10-14", description: "Publix Liquors", amountCents: -2345, pending: false },
  { id: "119", date: "2026-10-16", description: "Best Buy", amountCents: -12999, pending: false },
  { id: "120", date: "2026-10-18", description: "Taco Bell", amountCents: -845, pending: false },
  { id: "121", date: "2026-10-20", description: "Transfer to Savings", amountCents: -25000, pending: false },
  { id: "122", date: "2026-10-22", description: "AMC Theatres", amountCents: -3250, pending: false },
  { id: "123", date: "2026-10-24", description: "Lowe's Home Improvement", amountCents: -8745, pending: false },
  { id: "124", date: "2026-10-26", description: "Domino's Pizza", amountCents: -2345, pending: false },
  { id: "125", date: "2026-10-28", description: "Orlando Health", amountCents: -4500, pending: false },
  { id: "126", date: "2026-10-30", description: "Zelle Payment from Michael", amountCents: 7500, pending: false },
  { id: "127", date: "2026-11-01", description: "Transfer from Savings", amountCents: 50000, pending: false },
  { id: "128", date: "2026-11-03", description: "Venmo Payment to Alex", amountCents: -3500, pending: false },
  { id: "129", date: "2026-11-04", description: "Venmo Payment from John", amountCents: 2500, pending: false },
  { id: "130", date: "2026-11-06", description: "Church Donation", amountCents: -5000, pending: false },
  { id: "131", date: "2026-11-08", description: "Orlando Water Utilities", amountCents: -4567, pending: false },
  { id: "132", date: "2026-11-10", description: "Zelle Payment to Family", amountCents: -30000, pending: false },
  { id: "133", date: "2026-11-12", description: "CVS Pharmacy", amountCents: -1845, pending: false },
  { id: "134", date: "2026-11-14", description: "Best Buy", amountCents: -12999, pending: false },
  { id: "135", date: "2026-11-16", description: "Taco Bell", amountCents: -845, pending: false },
  { id: "136", date: "2026-11-18", description: "Transfer to Savings", amountCents: -25000, pending: false },
  { id: "137", date: "2026-11-20", description: "AMC Theatres", amountCents: -3250, pending: false },
  { id: "138", date: "2026-11-22", description: "Domino's Pizza", amountCents: -2345, pending: false },

  { id: "139", date: "2026-10-02", description: "Orlando Utilities Commission", amountCents: -9876, pending: false },
  { id: "140", date: "2026-10-05", description: "Auto Insurance Payment", amountCents: -14500, pending: false },
  { id: "141", date: "2026-10-07", description: "Car Wash Express", amountCents: -1800, pending: false },
  { id: "142", date: "2026-10-09", description: "Panera Bread", amountCents: -1675, pending: false },
  { id: "143", date: "2026-10-11", description: "Kroger", amountCents: -5432, pending: false },
  { id: "144", date: "2026-10-13", description: "Old Navy", amountCents: -4567, pending: false },
  { id: "145", date: "2026-10-15", description: "Amazon Marketplace", amountCents: -2345, pending: false },
  { id: "146", date: "2026-10-17", description: "Publix Store #67", amountCents: -6789, pending: false },
  { id: "147", date: "2026-10-19", description: "Chipotle Mexican Grill", amountCents: -1545, pending: false },
  { id: "148", date: "2026-10-21", description: "Wawa #5231", amountCents: -4234, pending: false },
  { id: "149", date: "2026-10-23", description: "Orlando Utilities Commission", amountCents: -9876, pending: false },
  { id: "150", date: "2026-10-25", description: "Auto Insurance Payment", amountCents: -14500, pending: false },
  { id: "151", date: "2026-10-27", description: "Car Wash Express", amountCents: -1800, pending: false },
  { id: "152", date: "2026-10-29", description: "Kroger", amountCents: -5432, pending: false },
  { id: "153", date: "2026-10-31", description: "Old Navy", amountCents: -4567, pending: false },

  { id: "154", date: "2026-11-01", description: "Orlando Utilities Commission", amountCents: -9876, pending: false },
  { id: "155", date: "2026-11-03", description: "Auto Insurance Payment", amountCents: -14500, pending: false },
  { id: "156", date: "2026-11-05", description: "Car Wash Express", amountCents: -1800, pending: false },
  { id: "157", date: "2026-11-07", description: "Panera Bread", amountCents: -1675, pending: false },
  { id: "158", date: "2026-11-09", description: "Kroger", amountCents: -5432, pending: false },
  { id: "159", date: "2026-11-11", description: "Old Navy", amountCents: -4567, pending: false },
  { id: "160", date: "2026-11-13", description: "Amazon Marketplace", amountCents: -2345, pending: false },
  { id: "161", date: "2026-11-15", description: "Publix Store #67", amountCents: -6789, pending: false },
  { id: "162", date: "2026-11-17", description: "Chipotle Mexican Grill", amountCents: -1545, pending: false },
  { id: "163", date: "2026-11-19", description: "Wawa #5231", amountCents: -4234, pending: false },
  { id: "164", date: "2026-11-21", description: "Orlando Utilities Commission", amountCents: -9876, pending: false },
  { id: "165", date: "2026-11-23", description: "Auto Insurance Payment", amountCents: -14500, pending: true },

  { id: "166", date: "2026-10-02", description: "CVS Pharmacy", amountCents: -1256, pending: false },
  { id: "167", date: "2026-10-04", description: "Chick-fil-A", amountCents: -1425, pending: false },
  { id: "168", date: "2026-10-06", description: "Walmart Supercenter", amountCents: -7634, pending: false },
  { id: "169", date: "2026-10-08", description: "Starbucks #1024", amountCents: -625, pending: false },
  { id: "170", date: "2026-10-10", description: "Amazon Marketplace", amountCents: -5432, pending: false },
  { id: "171", date: "2026-10-12", description: "Publix Store #67", amountCents: -6234, pending: false },
  { id: "172", date: "2026-10-14", description: "Shell Oil #4821", amountCents: -4123, pending: false },
  { id: "173", date: "2026-10-16", description: "Five Guys", amountCents: -1875, pending: false },
  { id: "174", date: "2026-10-18", description: "Target Store #1284", amountCents: -9234, pending: false },
  { id: "175", date: "2026-10-20", description: "Wawa #5231", amountCents: -3456, pending: false },
  { id: "176", date: "2026-10-22", description: "Publix Store #67", amountCents: -5123, pending: false },
  { id: "177", date: "2026-10-24", description: "Chick-fil-A", amountCents: -1125, pending: false },
  { id: "178", date: "2026-10-26", description: "Amazon Marketplace", amountCents: -6432, pending: false },
  { id: "179", date: "2026-10-28", description: "Shell Oil #4821", amountCents: -4234, pending: false },
  { id: "180", date: "2026-10-30", description: "Publix Store #67", amountCents: -7234, pending: false },

  { id: "181", date: "2026-11-02", description: "CVS Pharmacy", amountCents: -1256, pending: false },
  { id: "182", date: "2026-11-04", description: "Chick-fil-A", amountCents: -1425, pending: false },
  { id: "183", date: "2026-11-06", description: "Walmart Supercenter", amountCents: -7634, pending: false },
  { id: "184", date: "2026-11-08", description: "Starbucks #1024", amountCents: -625, pending: false },
  { id: "185", date: "2026-11-10", description: "Amazon Marketplace", amountCents: -5432, pending: false },
  { id: "186", date: "2026-11-12", description: "Publix Store #67", amountCents: -6234, pending: false },
  { id: "187", date: "2026-11-14", description: "Shell Oil #4821", amountCents: -4123, pending: false },
  { id: "188", date: "2026-11-16", description: "Five Guys", amountCents: -1875, pending: false },
  { id: "189", date: "2026-11-18", description: "Target Store #1284", amountCents: -9234, pending: false },
  { id: "190", date: "2026-11-20", description: "Wawa #5231", amountCents: -3456, pending: false },
  { id: "191", date: "2026-11-21", description: "Publix Store #67", amountCents: -5123, pending: false },
  { id: "192", date: "2026-11-21", description: "Chick-fil-A", amountCents: -1125, pending: false },
  { id: "193", date: "2026-11-22", description: "Amazon Marketplace", amountCents: -6432, pending: false },
  { id: "194", date: "2026-11-22", description: "Shell Oil #4821", amountCents: -4234, pending: false },
  { id: "195", date: "2026-11-22", description: "Publix Store #67", amountCents: -7234, pending: false },

  { id: "196", date: "2026-11-23", description: "Starbucks #1024", amountCents: -625, pending: true },
  { id: "197", date: "2026-11-23", description: "Wawa #5231", amountCents: -2345, pending: true },
  { id: "198", date: "2026-11-23", description: "Uber Technologies", amountCents: -1845, pending: true },
  { id: "199", date: "2026-11-23", description: "Venmo Payment from Alex", amountCents: 4500, pending: true },
  { id: "200", date: "2026-11-23", description: "Publix Store #67", amountCents: -3456, pending: true }
];

async function getBalance(){
  throw new Error("DB is down!");
}

const app = express();
app.use(express.json())

// Helpers and schemas

function sendValidationError(res: Response, error: z.ZodError): void {
  res.status(400).json({
    error: "Invalid request",
    errors: error.issues.map((issue) => ({
      field: issue.path[0],
      message: issue.message
    }))
  });
}

type ClientError = Error & { status: number; expose: boolean };

function isClientError(err: unknown): err is ClientError {
  return err instanceof Error 
    && "status" in err && typeof err.status === "number"
    && "expose" in err && err.expose === true
}

const TransactionQuerySchema = z.object({
  limit: z
    .string()
    .regex(/^\d+$/, "Limit must contain only digits")
    .transform(Number)
    .pipe(
      z
      .int()
      .min(1, "Limit must be at least 1")
      .max(100, "Limit must be at most 100")
    )
    .default(20)
    
})

const EnvSchema = z.object({
  PORT: z
    .coerce
    .number()
    .int()
    .min(1)
    .max(65535)
    .default(3000)
})

app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', ()=>{
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.path} ${res.statusCode} ${duration}ms`);
  });
  next();
})

app.post('/transactions', (req, res) => {
  const result = CreateTransactionSchema.safeParse(req.body);
  if (!result.success){
    sendValidationError(res, result.error);
    return;
  } 
  const transaction = {
    id: crypto.randomUUID(),
    ...result.data
  }
  exampleTransactions.push(transaction);
  res.status(201).json(transaction);
})

app.get('/boom', (req, res) => {
  throw new Error("sync boom");
})

app.get('/boom-async', async (req, res) => {
  const funcCallRes = await getBalance();
  res.json({ balance: funcCallRes });
})

app.get('/health', (req, res) => {
  res.json({ ok: true });
})

app.get('/transactions', (req, res) => {
  const result = TransactionQuerySchema.safeParse(req.query);
  if (!result.success){
    sendValidationError(res, result.error);
    return;
  }
  res.json(exampleTransactions.slice(0, result.data.limit));
})

app.use((req, res, next)=>{
  res.status(404).json({ error: "Not found"});
})

app.use((err: unknown, req: Request, res: Response, next: NextFunction)=> {
  if (isClientError(err) && err.status <= 499 && err.status >= 400){
    res.status(err.status).json({ error: err.message });
    return;
  }
  console.error("Error: ", err);
  res.status(500).json({ error: "Internal server error"});
})

const result = EnvSchema.safeParse(process.env);
if (!result.success){
  console.log('PORT variable must be a number between 1 and 65535!');
  process.exit(1);
} else {
  app.listen(result.data.PORT, ()=>{console.log("listening on port", result.data.PORT)});
}

