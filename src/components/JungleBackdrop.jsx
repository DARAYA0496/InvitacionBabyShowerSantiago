const LEAF_SRC = '/assets/jungle-leaves.jpg';

/**
 * Fondo panorámico de hojas tropicales y de selva ilustradas
 * a juego con las hojas detrás de Simba.
 */
export default function JungleBackdrop() {
  return (
    <div className="jungle-backdrop" aria-hidden="true">
      <img src={LEAF_SRC} alt="" className="bg-leaf bg-leaf-tl" />
      <img src={LEAF_SRC} alt="" className="bg-leaf bg-leaf-tr" />
      <img src={LEAF_SRC} alt="" className="bg-leaf bg-leaf-ml" />
      <img src={LEAF_SRC} alt="" className="bg-leaf bg-leaf-mr" />
      <img src={LEAF_SRC} alt="" className="bg-leaf bg-leaf-bl" />
      <img src={LEAF_SRC} alt="" className="bg-leaf bg-leaf-br" />
    </div>
  );
}
