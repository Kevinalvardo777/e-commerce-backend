"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_module_1 = require("./common/prisma.module");
const auth_module_1 = require("./auth/auth.module");
const users_module_1 = require("./users/users.module");
const companies_module_1 = require("./companies/companies.module");
const products_module_1 = require("./products/products.module");
const categories_module_1 = require("./categories/categories.module");
const customers_module_1 = require("./customers/customers.module");
const orders_module_1 = require("./orders/orders.module");
const cart_module_1 = require("./cart/cart.module");
const inventory_module_1 = require("./inventory/inventory.module");
const reports_module_1 = require("./reports/reports.module");
const feedback_module_1 = require("./feedback/feedback.module");
const files_module_1 = require("./files/files.module");
const audit_module_1 = require("./audit/audit.module");
const invoices_module_1 = require("./invoices/invoices.module");
const appEnvironment = process.env.APP_ENV || 'local';
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: [`environment/env.${appEnvironment}`, 'environment/env.local']
            }),
            prisma_module_1.PrismaModule,
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            companies_module_1.CompaniesModule,
            products_module_1.ProductsModule,
            categories_module_1.CategoriesModule,
            customers_module_1.CustomersModule,
            orders_module_1.OrdersModule,
            cart_module_1.CartModule,
            inventory_module_1.InventoryModule,
            reports_module_1.ReportsModule,
            feedback_module_1.FeedbackModule,
            files_module_1.FilesModule,
            audit_module_1.AuditModule,
            invoices_module_1.InvoicesModule
        ]
    })
], AppModule);
//# sourceMappingURL=app.module.js.map