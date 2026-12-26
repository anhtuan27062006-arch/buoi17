const orders = [
  { id: 1, product: "Laptop", time: 1000 },
  { id: 2, product: "Chuột", time: 2000 },
  { id: 3, product: "Bàn phím", time: 1500 },
];

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function processOrder(order) {
  await delay(order.time);
  if (!order.product) throw new Error(`Đơn hàng ${order.id} không hợp lệ`);
  return `Đơn hàng ${order.id} - ${order.product}: hoàn thành`;
}

async function runSequential(orders) {
  const results = [];
  for (const order of orders) {
    results.push(await processOrder(order)); // chờ xong đơn này mới sang đơn sau
  }
  return results;
}

function runParallel(orders) {
  // map khởi chạy tất cả cùng lúc, Promise.all giữ đúng thứ tự kết quả
  return Promise.all(orders.map(processOrder));
}

async function retry(fn, times) {
  for (let attempt = 1; attempt <= times; attempt++) {
    try {
      return await fn(); // cần await để catch bắt được lỗi
    } catch (error) {
      if (attempt === times) throw error;
      await delay(500);
    }
  }
}

async function measure(title, run) {
  console.log(`--- ${title} ---`);
  const start = Date.now();
  try {
    const results = await run(orders);
    results.forEach((line) => console.log(line));
  } catch (error) {
    console.error(error.message);
  }
  console.log(`Tổng thời gian: khoảng ${Date.now() - start}ms\n`);
}

let count = 0;

async function unstableTask() {
  count++;
  if (count < 3) throw new Error(`Lần ${count} thất bại`);
  return `Thành công ở lần ${count}`;
}

async function main() {
  await measure("Chạy tuần tự", runSequential);
  await measure("Chạy song song", runParallel);

  try {
    console.log(await retry(unstableTask, 3));
  } catch (error) {
    console.error(error.message);
  }
}

main();