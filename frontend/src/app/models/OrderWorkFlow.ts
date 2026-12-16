import { OrderStage, OrderStatus, OrderWorkflowConfig } from './Order';

export class OrderWorkflow {
  constructor(private config: OrderWorkflowConfig) {}

  get stages(): OrderStage[] {
    return this.config.stages;
  }

  getStage(status: OrderStatus): OrderStage | undefined {
    return this.stages.find((stage) => stage.key === status);
  }

  getStageIndex(status: OrderStatus): number {
    return this.stages.findIndex((stage) => stage.key === status);
  }

  canCancel(status: OrderStatus): boolean {
    return this.getStage(status)?.cancellable ?? false;
  }

  deductsInventory(status: OrderStatus): boolean {
    return this.getStage(status)?.deductsInventory ?? false;
  }

  getNextStage(status: OrderStatus): OrderStage | undefined {
    const index = this.getStageIndex(status);

    return index >= 0 ? this.stages[index + 1] : undefined;
  }

  isFinalStage(status: OrderStatus): boolean {
    const index = this.getStageIndex(status);

    return index >= 0 && index === this.stages.length - 1;
  }
}
