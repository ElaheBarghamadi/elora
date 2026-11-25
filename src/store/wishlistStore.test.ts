import { beforeEach, describe, expect, it } from 'vitest';
import { useWishlistStore } from './wishlistStore';

beforeEach(() => {
  useWishlistStore.setState({ ids: [] });
});

describe('wishlistStore', () => {
  it('toggle محصول جدید را اضافه می‌کند و true برمی‌گرداند', () => {
    expect(useWishlistStore.getState().toggle('p01')).toBe(true);
    expect(useWishlistStore.getState().ids).toEqual(['p01']);
  });
  it('toggle محصول موجود آن را حذف می‌کند و false برمی‌گرداند', () => {
    useWishlistStore.getState().toggle('p01');
    expect(useWishlistStore.getState().toggle('p01')).toBe(false);
    expect(useWishlistStore.getState().ids).toEqual([]);
  });
  it('remove محصول را حذف می‌کند', () => {
    useWishlistStore.getState().toggle('p01');
    useWishlistStore.getState().toggle('p02');
    useWishlistStore.getState().remove('p01');
    expect(useWishlistStore.getState().ids).toEqual(['p02']);
  });
  it('remove محصول ناموجود بی‌اثر است', () => {
    useWishlistStore.getState().remove('ناموجود');
    expect(useWishlistStore.getState().ids).toEqual([]);
  });
  it('در localStorage ذخیره می‌شود', () => {
    useWishlistStore.getState().toggle('p01');
    const raw = localStorage.getItem('elora.wishlist.v1');
    expect(raw).toBeTruthy();
    expect(JSON.parse(raw!).state.ids).toEqual(['p01']);
  });
});
