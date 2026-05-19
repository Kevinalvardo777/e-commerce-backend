import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { PrismaModule } from './common/prisma.module'
import { AuthModule } from './auth/auth.module'
import { UsersModule } from './users/users.module'
import { CompaniesModule } from './companies/companies.module'
import { ProductsModule } from './products/products.module'
import { CategoriesModule } from './categories/categories.module'
import { CustomersModule } from './customers/customers.module'
import { OrdersModule } from './orders/orders.module'
import { CartModule } from './cart/cart.module'
import { InventoryModule } from './inventory/inventory.module'
import { ReportsModule } from './reports/reports.module'
import { FeedbackModule } from './feedback/feedback.module'
import { FilesModule } from './files/files.module'
import { AuditModule } from './audit/audit.module'
import { InvoicesModule } from './invoices/invoices.module'

const appEnvironment = process.env.APP_ENV || 'local'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [`environment/env.${appEnvironment}`, 'environment/env.local']
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    CompaniesModule,
    ProductsModule,
    CategoriesModule,
    CustomersModule,
    OrdersModule,
    CartModule,
    InventoryModule,
    ReportsModule,
    FeedbackModule,
    FilesModule,
    AuditModule,
    InvoicesModule
  ]
})
export class AppModule {}
