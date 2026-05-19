"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new client_1.PrismaClient();
async function main() {
    const company = await prisma.company.upsert({
        where: { name: 'PROMERCA' },
        update: { taxRate: 15 },
        create: {
            id: 'PROMERCA',
            name: 'PROMERCA',
            logoUrl: 'https://via.placeholder.com/160x60?text=PROMERCA',
            primaryColor: '#f16c09',
            secondaryColor: '#fbd38d',
            contactEmail: 'info@promerca.com',
            contactPhone: '+593123456789',
            currency: 'USD',
            taxRate: 15,
            aboutText: 'Plataforma B2B para ventas de confección y papelería con administración de pedidos, cotizaciones y stock.'
        }
    });
    const password = await bcrypt.hash('Promerca123!', 10);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@promerca.com' },
        update: {},
        create: {
            email: 'admin@promerca.com',
            password,
            firstName: 'Admin',
            lastName: 'Promerca',
            role: client_1.UserRole.admin_empresa,
            companyId: company.id
        }
    });
    const categoryConfeccion = await prisma.category.upsert({
        where: { companyId_name: { companyId: company.id, name: 'CONFECCIÓN' } },
        update: {},
        create: { name: 'CONFECCIÓN', icon: 'tshirt', displayOrder: 1, companyId: company.id }
    });
    const categoryPapeleria = await prisma.category.upsert({
        where: { companyId_name: { companyId: company.id, name: 'PAPELERÍA' } },
        update: {},
        create: { name: 'PAPELERÍA', icon: 'pen', displayOrder: 2, companyId: company.id }
    });
    const subAgujas = await prisma.subcategory.upsert({
        where: { companyId_name: { companyId: company.id, name: 'Agujas para Maquina' } },
        update: {},
        create: { name: 'Agujas para Maquina', displayOrder: 1, categoryId: categoryConfeccion.id, companyId: company.id }
    });
    const subCrochet = await prisma.subcategory.upsert({
        where: { companyId_name: { companyId: company.id, name: 'Agujas Crochet' } },
        update: {},
        create: { name: 'Agujas Crochet', displayOrder: 2, categoryId: categoryConfeccion.id, companyId: company.id }
    });
    const subPompones = await prisma.subcategory.upsert({
        where: { companyId_name: { companyId: company.id, name: 'Pompones' } },
        update: {},
        create: { name: 'Pompones', displayOrder: 1, categoryId: categoryPapeleria.id, companyId: company.id }
    });
    const producto1 = await prisma.product.upsert({
        where: { code: '09#N' },
        update: {},
        create: {
            code: '09#N',
            name: 'AGUJAS SINGER #9 X 250 UNIDADES',
            description: 'Agujas para máquina con empaque Singer.',
            categoryId: categoryConfeccion.id,
            subcategoryId: subAgujas.id,
            companyId: company.id,
            stock: 185,
            lowStockThreshold: 80,
            price1: 7.95,
            price2: 10.34,
            images: { create: [{ url: 'https://via.placeholder.com/500x350?text=AGUJAS+SINGER+9' }] }
        }
    });
    await prisma.product.upsert({
        where: { code: '11#N' },
        update: {},
        create: {
            code: '11#N',
            name: 'AGUJAS SINGER #11 X 250 UNIDADES',
            description: 'Agujas de alta resistencia para costura industrial.',
            categoryId: categoryConfeccion.id,
            subcategoryId: subAgujas.id,
            companyId: company.id,
            stock: 345,
            lowStockThreshold: 80,
            price1: 7.95,
            price2: 10.34,
            images: { create: [{ url: 'https://via.placeholder.com/500x350?text=AGUJAS+SINGER+11' }] }
        }
    });
    await prisma.product.upsert({
        where: { code: '14#N' },
        update: {},
        create: {
            code: '14#N',
            name: 'AGUJAS SINGER #14 X 250 UNIDADES',
            description: 'Agujas Singer para textiles pesados.',
            categoryId: categoryConfeccion.id,
            subcategoryId: subAgujas.id,
            companyId: company.id,
            stock: 2163,
            lowStockThreshold: 80,
            price1: 7.95,
            price2: 10.34,
            images: { create: [{ url: 'https://via.placeholder.com/500x350?text=AGUJAS+SINGER+14' }] }
        }
    });
    await prisma.product.upsert({
        where: { code: 'ACRO-A0' },
        update: {},
        create: {
            code: 'ACRO-A0',
            name: 'AGUJAS CROCHET ACRO-A0',
            description: 'Agujas crochet para manualidades.',
            categoryId: categoryConfeccion.id,
            subcategoryId: subCrochet.id,
            companyId: company.id,
            stock: 72,
            lowStockThreshold: 50,
            price1: 2.5,
            price2: 3.1,
            images: { create: [{ url: 'https://via.placeholder.com/500x350?text=AGUJAS+CROCHET' }] }
        }
    });
    const productoPapeleria = await prisma.product.upsert({
        where: { code: 'BOLI-001' },
        update: {},
        create: {
            code: 'BOLI-001',
            name: 'BORLAS BLANCA X 1000 UNIDADES',
            description: 'Borlas blancas para manualidades y decoración.',
            categoryId: categoryPapeleria.id,
            subcategoryId: subPompones.id,
            companyId: company.id,
            stock: 60,
            lowStockThreshold: 50,
            price1: 7.16,
            price2: 8.6,
            images: { create: [{ url: 'https://via.placeholder.com/500x350?text=BORLAS+BLANCA' }] }
        }
    });
    await prisma.product.upsert({
        where: { code: 'BOLI-003' },
        update: {},
        create: {
            code: 'BOLI-003',
            name: 'BORLAS ROSA X 1000 UNIDADES',
            description: 'Borlas rosa para manualidades y decoración.',
            categoryId: categoryPapeleria.id,
            subcategoryId: subPompones.id,
            companyId: company.id,
            stock: 36,
            lowStockThreshold: 50,
            price1: 7.16,
            price2: 9.3,
            images: { create: [{ url: 'https://via.placeholder.com/500x350?text=BORLAS+ROSA' }] }
        }
    });
    const cliente1 = await prisma.customer.upsert({
        where: { clientCode: 'CLIENTE1' },
        update: { paymentTerms: '30 dias', creditLimit: 1200, outstandingBalance: 280 },
        create: {
            companyId: company.id,
            name: 'ADELA CECIBEL SALAS SALTOS',
            clientCode: 'CLIENTE1',
            ruc: '1202794994001',
            dni: '1202794994',
            phones: '052758780',
            email: 'promercafacturacion@gmail.com',
            province: 'LOS RÍOS',
            canton: 'QUEVEDO',
            address: 'QUEVEDO / MERCADO #3 ISLA #1',
            contactPerson: 'ADELA SALAS',
            customerType: 'Distribuidor',
            paymentTerms: '30 dias',
            creditLimit: 1200,
            outstandingBalance: 280
        }
    });
    const cliente2 = await prisma.customer.upsert({
        where: { clientCode: 'CLIENTE2' },
        update: { paymentTerms: '60 dias', creditLimit: 600, outstandingBalance: 525 },
        create: {
            companyId: company.id,
            name: 'ALEJANDRO FELIX DIAZ',
            clientCode: 'CLIENTE2',
            ruc: '1708563232001',
            dni: '1708563232',
            phones: '0987386558',
            email: 'gfelixdia@hotmail.com',
            province: 'PICHINCHA',
            canton: 'QUITO',
            address: 'HUACHI Y SABANILLA',
            contactPerson: 'ALEJANDRO DIAZ',
            customerType: 'Mayorista',
            paymentTerms: '60 dias',
            creditLimit: 600,
            outstandingBalance: 525
        }
    });
    await prisma.order.upsert({
        where: { orderNumber: 'COTIZACION00002' },
        update: { taxableAmount: 8, taxRate: 15, taxAmount: 1.2, total: 9.2 },
        create: {
            orderNumber: 'COTIZACION00002',
            companyId: company.id,
            customerId: cliente1.id,
            userId: admin.id,
            status: client_1.OrderStatus.COTIZACION_ENVIADA,
            terms: '30 días',
            currentDate: new Date('2026-05-06'),
            subtotal: 8,
            discountPercent: 0,
            discountAmount: 0,
            taxableAmount: 8,
            taxRate: 15,
            taxAmount: 1.2,
            total: 9.2,
            notes: 'Cotización enviada al cliente.',
            items: {
                create: [{
                        productId: producto1.id,
                        quantity: 1,
                        priceType: client_1.PriceType.PVP1,
                        unitPrice: 7.95,
                        discountPercent: 0,
                        discountAmount: 0,
                        subtotal: 7.95,
                        total: 7.95
                    }]
            }
        }
    });
    await prisma.order.upsert({
        where: { orderNumber: 'COTIZACION00003' },
        update: { taxableAmount: 7.16, taxRate: 15, taxAmount: 1.07, total: 8.23 },
        create: {
            orderNumber: 'COTIZACION00003',
            companyId: company.id,
            customerId: cliente2.id,
            userId: admin.id,
            status: client_1.OrderStatus.COTIZACION_CREADA,
            terms: '60 días',
            currentDate: new Date('2026-05-06'),
            subtotal: 7.16,
            discountPercent: 0,
            discountAmount: 0,
            taxableAmount: 7.16,
            taxRate: 15,
            taxAmount: 1.07,
            total: 8.23,
            notes: 'Cotización creada desde venta directa.',
            items: {
                create: [{
                        productId: productoPapeleria.id,
                        quantity: 1,
                        priceType: client_1.PriceType.PVP1,
                        unitPrice: 7.16,
                        discountPercent: 0,
                        discountAmount: 0,
                        subtotal: 7.16,
                        total: 7.16
                    }]
            }
        }
    });
    await prisma.feedback.upsert({
        where: { id: 'feedback-sample-1' },
        update: {},
        create: {
            id: 'feedback-sample-1',
            companyId: company.id,
            userId: admin.id,
            type: client_1.FeedbackType.SUGERENCIA,
            message: 'Me gustaría poder filtrar clientes por tipo y provincia en la misma vista.',
            status: client_1.FeedbackStatus.NUEVO
        }
    });
}
main()
    .catch((error) => {
    console.error(error);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map