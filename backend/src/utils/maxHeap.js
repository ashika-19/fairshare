/** Max-heap of { userId, amount }. Larger amount wins; ties go to the smaller userId. */
class MaxHeap {
  constructor() {
    this.items = [];
  }

  size() {
    return this.items.length;
  }

  peek() {
    return this.items[0];
  }

  push(item) {
    this.items.push(item);
    this.bubbleUp(this.items.length - 1);
  }

  pop() {
    if (this.items.length === 0) return undefined;
    const top = this.items[0];
    const last = this.items.pop();
    if (this.items.length > 0) {
      this.items[0] = last;
      this.sinkDown(0);
    }
    return top;
  }

  isHigher(a, b) {
    if (a.amount !== b.amount) return a.amount > b.amount;
    return a.userId < b.userId;
  }

  swap(i, j) {
    [this.items[i], this.items[j]] = [this.items[j], this.items[i]];
  }

  bubbleUp(index) {
    let child = index;
    while (child > 0) {
      const parent = Math.floor((child - 1) / 2);
      if (!this.isHigher(this.items[child], this.items[parent])) break;
      this.swap(child, parent);
      child = parent;
    }
  }

  sinkDown(index) {
    let parent = index;
    const length = this.items.length;

    while (true) {
      const left = 2 * parent + 1;
      const right = left + 1;
      let best = parent;

      if (left < length && this.isHigher(this.items[left], this.items[best]))
        best = left;
      if (right < length && this.isHigher(this.items[right], this.items[best]))
        best = right;
      if (best === parent) return;

      this.swap(parent, best);
      parent = best;
    }
  }
}

module.exports = MaxHeap;
