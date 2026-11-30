/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function seed(knex) {
  // 1. Delete in reverse foreign key dependency order
  await knex('order_item').del();
  await knex('orders').del();
  await knex('events_zone').del();
  await knex('events').del();
  await knex('venue').del();
  await knex('users').del();

  // 2. Users
  await knex('users').insert([
    {
      id: '11111111-1111-4111-8111-111111111101',
      name: 'Dara Sok',
      phone_number: '+85510203040',
      role: 'admin',
    },
    {
      id: '11111111-1111-4111-8111-111111111102',
      name: 'Srey Leak',
      phone_number: '+85510203041',
      role: 'customer',
    },
    {
      id: '11111111-1111-4111-8111-111111111103',
      name: 'Vannak Chan',
      phone_number: '+85510203042',
      role: 'customer',
    },
  ]);

  // 3. Venues
  await knex('venue').insert([
    {
      id: '22222222-2222-4222-8222-222222222201',
      name: 'Koh Pich Theatre',
      address: 'Koh Pich Island, Phnom Penh',
    },
    {
      id: '22222222-2222-4222-8222-222222222202',
      name: 'Chroy Changvar Convention Center',
      address: 'National Highway 6A, Phnom Penh',
    },
  ]);

  // 4. Events
  await knex('events').insert([
    {
      id: '33333333-3333-4333-8333-333333333301',
      name: 'Phnom Penh Jazz & Soul Night',
      venue_id: '22222222-2222-4222-8222-222222222201',
      date: '2027-01-18',
      start_time: '19:00:00',
      status: 'upcoming',
    },
    {
      id: '33333333-3333-4333-8333-333333333302',
      name: 'Digital Creator Summit',
      venue_id: '22222222-2222-4222-8222-222222222202',
      date: '2027-02-10',
      start_time: '09:00:00',
      status: 'upcoming',
    },
  ]);

  // 5. Event Zones (price as decimal-compatible value, total_quan & remaining)
  await knex('events_zone').insert([
    {
      id: '44444444-4444-4444-8444-444444444401',
      event_id: '33333333-3333-4333-8333-333333333301',
      zone: 'Front Row',
      price: '75.00',
      total_quan: 80,
      remaining: 78,
    },
    {
      id: '44444444-4444-4444-8444-444444444402',
      event_id: '33333333-3333-4333-8333-333333333301',
      zone: 'Balcony',
      price: '35.00',
      total_quan: 200,
      remaining: 200,
    },
    {
      id: '44444444-4444-4444-8444-444444444403',
      event_id: '33333333-3333-4333-8333-333333333302',
      zone: 'Standard Pass',
      price: '25.00',
      total_quan: 400,
      remaining: 399,
    },
  ]);

  // 6. Orders
  await knex('orders').insert([
    {
      id: '55555555-5555-4555-8555-555555555501',
      user_id: '11111111-1111-4111-8111-111111111102',
      payment_method: 'ABA Pay',
      payment_status: 'paid',
      total_amount: 150,
    },
    {
      id: '55555555-5555-4555-8555-555555555502',
      user_id: '11111111-1111-4111-8111-111111111103',
      payment_method: 'KHQR',
      payment_status: 'pending',
      total_amount: 25,
    },
  ]);

  // 7. Order Items (zone_id + event_id must match an events_zone row)
  await knex('order_item').insert([
    {
      id: '66666666-6666-4666-8666-666666666601',
      order_id: '55555555-5555-4555-8555-555555555501',
      zone_id: '44444444-4444-4444-8444-444444444401',
      event_id: '33333333-3333-4333-8333-333333333301',
      price_at_purchase: '75.00',
      is_used: false,
    },
    {
      id: '66666666-6666-4666-8666-666666666602',
      order_id: '55555555-5555-4555-8555-555555555501',
      zone_id: '44444444-4444-4444-8444-444444444401',
      event_id: '33333333-3333-4333-8333-333333333301',
      price_at_purchase: '75.00',
      is_used: false,
    },
    {
      id: '66666666-6666-4666-8666-666666666603',
      order_id: '55555555-5555-4555-8555-555555555502',
      zone_id: '44444444-4444-4444-8444-444444444403',
      event_id: '33333333-3333-4333-8333-333333333302',
      price_at_purchase: '25.00',
      is_used: false,
    },
  ]);
}