import { OrderService } from './order.service.js';

const orderService = new OrderService();

export class OrderController {
  async create(req, res, next) {
    try {
      const { items } = req.body;
      const order = await orderService.createOrder(req.user._id, items, req.user.email);
      res.status(201).json({ success: true, data: order });
    } catch (error) {
      next(error);
    }
  }

  async mockCheckout(req, res, next) {
    try {
      const { orderId } = req.body;
      const order = await orderService.mockCheckout(orderId, req.user._id);
      res.json({ success: true, data: order });
    } catch (error) {
      next(error);
    }
  }

  async getMyOrders(req, res, next) {
    try {
      const orders = await orderService.getOrdersByUser(req.user._id);
      res.json({ success: true, data: orders });
    } catch (error) {
      next(error);
    }
  }

  async getCreatorSales(req, res, next) {
    try {
      const orders = await orderService.getCreatorTemplateSales(req.user._id);
      res.json({ success: true, data: orders });
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const order = await orderService.getOrderById(req.params.id, req.user._id);
      res.json({ success: true, data: order });
    } catch (error) {
      next(error);
    }
  }

  async adminGetAll(req, res, next) {
    try {
      const result = await orderService.getAllOrders(req.query);
      res.json({ success: true, data: result.orders, pagination: result.pagination });
    } catch (error) {
      next(error);
    }
  }

  async adminFulfill(req, res, next) {
    try {
      const order = await orderService.adminFulfillOrder(req.params.id);
      res.json({ success: true, data: order });
    } catch (error) {
      next(error);
    }
  }
}
