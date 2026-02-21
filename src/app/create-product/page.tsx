import { CreateProductForm } from "@/components/CreateProductForm";

export default function CreateProductPage() {
  return (
    <div className="min-h-screen bg-muted/40 pb-20">
      <div className="container mx-auto max-w-4xl py-10 space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Создать товар</h1>
          <p className="text-muted-foreground">
            Добавьте новый товар в ваш каталог. Заполните детали ниже.
          </p>
        </div>

        <CreateProductForm />
      </div>
    </div>
  );
}
