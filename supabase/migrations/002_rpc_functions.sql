-- RPC function to get customer balances efficiently
-- Used by the service layer to avoid N+1 queries

CREATE OR REPLACE FUNCTION get_customer_balances(p_user_id UUID)
RETURNS TABLE(customer_id BIGINT, balance NUMERIC)
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT
    t.customer_id,
    COALESCE(SUM(t.amount), 0) AS balance
  FROM transactions t
  JOIN customers c ON c.id = t.customer_id
  WHERE t.user_id = p_user_id
    AND t.deleted_at IS NULL
    AND c.deleted_at IS NULL
  GROUP BY t.customer_id;
$$;
