// Apply the original SWF BLURFILTER via the same pinned FFDec renderer.
import com.jpexs.decompiler.flash.types.filters.BLURFILTER;
import com.jpexs.helpers.SerializableImage;
import javax.imageio.ImageIO;
import java.awt.AlphaComposite;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.File;

class ExportIkkakuBlur {
    public static void main(String[] args) throws Exception {
        BufferedImage source = ImageIO.read(new File(args[0]));
        BLURFILTER f = new BLURFILTER();
        f.blurX = 0; f.blurY = 10; f.passes = 1;
        int px = (int)Math.ceil(f.getDeltaX());
        int py = (int)Math.ceil(f.getDeltaY());
        BufferedImage padded = new BufferedImage(source.getWidth() + 2*px,
                source.getHeight() + 2*py, BufferedImage.TYPE_INT_ARGB);
        Graphics2D g = padded.createGraphics();
        g.setComposite(AlphaComposite.Src);
        g.drawImage(source, px, py, null);
        g.dispose();
        SerializableImage out = f.apply(new SerializableImage(padded), 1, px, py,
                source.getWidth(), source.getHeight());
        if (!ImageIO.write(out.getBufferedImage(), "png", new File(args[1]))) {
            throw new IllegalStateException("PNG renderer missing");
        }
    }
}
